import { sha256Hex } from './chirkutCrypto';

const DB_NAME = 'vtr_offline_media_db_v1';
const DB_VERSION = 1;
const STORE_META = 'meta';
const STORE_BLOBS = 'blobs';
const STORE_LYRICS = 'lyrics';
const ACTIVE_FOLDER_META_KEY = 'active_folder_v1';

const MAX_SINGLE_BLOB_BYTES = 120 * 1024 * 1024; // 120 MB per file for offline IndexedDB cache
const MAX_TOTAL_IDB_BYTES = 450 * 1024 * 1024; // 450 MB soft total cache cap

const AUDIO_EXT_RE = /\.(mp3|m4a|aac|ogg|opus|wav|flac|wma|amr|m4b|aiff|aif)$/i;
const VIDEO_EXT_RE = /\.(mp4|mkv|webm|3gp|mov|avi|m4v|ts|flv|wmv|mpeg|mpg)$/i;

export interface LocalFolderTrackMeta {
  id: string;
  title: string;
  fileName: string;
  relativePath: string;
  mimeType: string;
  size: number;
  lastModified: number;
  durationSec: number;
  isVideo: boolean;
  hasStoredBlob: boolean;
}

export interface LocalFolderMetaRecord {
  key: string;
  folderName: string;
  savedAt: number;
  tracks: LocalFolderTrackMeta[];
}

export interface StoredLocalLyrics {
  songTitle?: string;
  artist?: string;
  instrumental?: boolean;
  sourceType: 'audio' | 'search' | 'manual';
  lines: Array<{ startSec: number; endSec: number; text: string }>;
  savedAt: number;
}

let dbPromise: Promise<IDBDatabase> | null = null;
let folderWriteGeneration = 0;

function openOfflineMediaDb(): Promise<IDBDatabase> {
  if (typeof indexedDB === 'undefined') {
    return Promise.reject(new Error('IndexedDB unavailable'));
  }
  if (dbPromise) return dbPromise;

  dbPromise = new Promise<IDBDatabase>((resolve, reject) => {
    try {
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_META)) {
          db.createObjectStore(STORE_META, { keyPath: 'key' });
        }
        if (!db.objectStoreNames.contains(STORE_BLOBS)) {
          db.createObjectStore(STORE_BLOBS);
        }
        if (!db.objectStoreNames.contains(STORE_LYRICS)) {
          db.createObjectStore(STORE_LYRICS);
        }
      };
      req.onsuccess = () => {
        const db = req.result;
        db.onclose = () => {
          dbPromise = null;
        };
        db.onversionchange = () => {
          db.close();
          dbPromise = null;
        };
        resolve(db);
      };
      req.onerror = () => {
        dbPromise = null;
        reject(req.error || new Error('Failed to open IndexedDB'));
      };
    } catch (err) {
      dbPromise = null;
      reject(err);
    }
  });

  return dbPromise;
}

function idbRequest<T>(req: IDBRequest<T>): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error('IndexedDB request failed'));
  });
}

function idbTransactionDone(tx: IDBTransaction): Promise<void> {
  return new Promise<void>((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error || new Error('IndexedDB transaction failed'));
    tx.onabort = () => reject(tx.error || new Error('IndexedDB transaction aborted'));
  });
}

export function isSupportedOfflineMediaFile(file: File): { supported: boolean; isVideo: boolean } {
  const baseName = file.name.trim();
  if (!baseName || baseName.startsWith('.') || baseName.startsWith('._')) {
    return { supported: false, isVideo: false };
  }

  const type = (file.type || '').toLowerCase();
  if (type.startsWith('video/') || VIDEO_EXT_RE.test(baseName)) {
    return { supported: true, isVideo: true };
  }
  if (type.startsWith('audio/') || AUDIO_EXT_RE.test(baseName)) {
    return { supported: true, isVideo: false };
  }
  return { supported: false, isVideo: false };
}

export function cleanMediaFileTitle(fileName: string): string {
  const withoutExt = fileName.replace(/\.[^.]+$/, '');
  let cleaned = withoutExt
    .replace(/^[\d]{1,3}[\s._\-)]+(?=[A-Za-z\u0980-\u09FF\u0900-\u097F])/, '')
    .replace(/[_]+/g, ' ')
    .replace(/\.(?=[A-Za-z\u0980-\u09FF])/g, ' ')
    .replace(
      /[[(][^\]\)]*(?:kbps|720p|1080p|2160p|4k|hd|uhd|official\s*(?:video|audio|lyric(?:al)?|music)|full\s*(?:video|audio|song)|lyric(?:al)?\s*video|video\s*song|audio\s*song|mp3|mp4|mkv|pagalworld|pagalnew|djpunjab|mr-?jatt|wapking)[^\]\)]*[\])]/gi,
      ' '
    )
    .replace(
      /\b(?:320\s*kbps|192\s*kbps|128\s*kbps|1080p|720p|full\s*video\s*song|full\s*hd\s*video|official\s*(?:music\s*)?video|official\s*audio)\b/gi,
      ' '
    )
    .replace(/\s+/g, ' ')
    .trim();

  if (!cleaned) {
    cleaned = withoutExt.replace(/[-_]+/g, ' ').trim() || 'স্থানীয় গান';
  }
  return cleaned.slice(0, 120);
}

export function extractFolderDisplayName(files: File[]): string {
  for (const f of files) {
    const rel = (f as File & { webkitRelativePath?: string }).webkitRelativePath || '';
    if (rel.includes('/')) {
      const top = rel.split('/')[0]?.trim();
      if (top) return top.slice(0, 40);
    }
  }
  return 'ফোন/SD ফোল্ডার';
}

export function prepareSelectedFolderTracks(rawFiles: FileList | File[]): {
  folderName: string;
  tracks: LocalFolderTrackMeta[];
  fileById: Map<string, File>;
} {
  const allFiles = Array.from(rawFiles);
  const mediaFiles: Array<{ file: File; isVideo: boolean; relPath: string }> = [];

  for (const file of allFiles) {
    const check = isSupportedOfflineMediaFile(file);
    if (!check.supported || file.size <= 0) continue;
    const relPath =
      (file as File & { webkitRelativePath?: string }).webkitRelativePath || file.name;
    mediaFiles.push({ file, isVideo: check.isVideo, relPath });
  }

  mediaFiles.sort((a, b) =>
    a.relPath.localeCompare(b.relPath, undefined, { numeric: true, sensitivity: 'base' })
  );

  const folderName = extractFolderDisplayName(mediaFiles.map((m) => m.file));
  const seenIds = new Set<string>();
  const tracks: LocalFolderTrackMeta[] = [];
  const fileById = new Map<string, File>();

  for (const item of mediaFiles) {
    const { file, isVideo, relPath } = item;
    let id = `sd_${sha256Hex(`${file.name.toLowerCase()}|${file.size}`).slice(0, 24)}`;
    if (seenIds.has(id)) {
      let suffix = 2;
      while (seenIds.has(`${id}_${suffix}`)) suffix++;
      id = `${id}_${suffix}`;
    }
    seenIds.add(id);

    fileById.set(id, file);
    tracks.push({
      id,
      title: cleanMediaFileTitle(file.name),
      fileName: file.name,
      relativePath: relPath,
      mimeType: file.type || (isVideo ? 'video/mp4' : 'audio/mpeg'),
      size: file.size,
      lastModified: file.lastModified || 0,
      durationSec: 0,
      isVideo,
      hasStoredBlob: false,
    });
  }

  return { folderName, tracks, fileById };
}

export async function persistLocalFolderInBackground(params: {
  folderName: string;
  tracks: LocalFolderTrackMeta[];
  fileById: Map<string, File>;
}): Promise<{ savedBlobCount: number; skippedCount: number }> {
  const myGen = ++folderWriteGeneration;
  const { folderName, tracks, fileById } = params;

  try {
    const db = await openOfflineMediaDb();
    if (myGen !== folderWriteGeneration) {
      return { savedBlobCount: 0, skippedCount: tracks.length };
    }

    // Clear old folder blobs & save initial metadata first
    {
      const clearTx = db.transaction([STORE_BLOBS, STORE_META], 'readwrite');
      clearTx.objectStore(STORE_BLOBS).clear();
      clearTx.objectStore(STORE_META).put({
        key: ACTIVE_FOLDER_META_KEY,
        folderName,
        savedAt: Date.now(),
        tracks: tracks.map((t) => ({ ...t, hasStoredBlob: false })),
      } satisfies LocalFolderMetaRecord);
      await idbTransactionDone(clearTx);
    }

    let savedBytes = 0;
    let savedBlobCount = 0;
    let skippedCount = 0;
    const updatedTracks = tracks.map((t) => ({ ...t, hasStoredBlob: false }));

    for (let i = 0; i < updatedTracks.length; i++) {
      if (myGen !== folderWriteGeneration) break;

      const meta = updatedTracks[i];
      const file = fileById.get(meta.id);
      if (!file) {
        skippedCount++;
        continue;
      }

      if (file.size > MAX_SINGLE_BLOB_BYTES || savedBytes + file.size > MAX_TOTAL_IDB_BYTES) {
        skippedCount++;
        continue;
      }

      try {
        const blobTx = db.transaction(STORE_BLOBS, 'readwrite');
        blobTx.objectStore(STORE_BLOBS).put(file, meta.id);
        await idbTransactionDone(blobTx);
        if (myGen !== folderWriteGeneration) break;
        meta.hasStoredBlob = true;
        savedBytes += file.size;
        savedBlobCount++;
      } catch {
        // QuotaExceededError or browser storage limit: stop caching blobs gracefully
        skippedCount += updatedTracks.length - i;
        break;
      }

      // Periodically flush updated hasStoredBlob progress & yield to UI thread
      if ((i + 1) % 4 === 0 || i === updatedTracks.length - 1) {
        if (myGen !== folderWriteGeneration) break;
        const metaTx = db.transaction(STORE_META, 'readwrite');
        metaTx.objectStore(STORE_META).put({
          key: ACTIVE_FOLDER_META_KEY,
          folderName,
          savedAt: Date.now(),
          tracks: updatedTracks,
        } satisfies LocalFolderMetaRecord);
        await idbTransactionDone(metaTx).catch(() => {});
        await new Promise((r) => setTimeout(r, 15));
      }
    }

    if (myGen === folderWriteGeneration) {
      const finalMetaTx = db.transaction(STORE_META, 'readwrite');
      finalMetaTx.objectStore(STORE_META).put({
        key: ACTIVE_FOLDER_META_KEY,
        folderName,
        savedAt: Date.now(),
        tracks: updatedTracks,
      } satisfies LocalFolderMetaRecord);
      await idbTransactionDone(finalMetaTx).catch(() => {});
    }

    return { savedBlobCount, skippedCount };
  } catch {
    return { savedBlobCount: 0, skippedCount: tracks.length };
  }
}

export async function loadSavedLocalFolderMeta(): Promise<LocalFolderMetaRecord | null> {
  try {
    const db = await openOfflineMediaDb();
    const tx = db.transaction(STORE_META, 'readonly');
    const record = (await idbRequest(
      tx.objectStore(STORE_META).get(ACTIVE_FOLDER_META_KEY)
    )) as LocalFolderMetaRecord | undefined;

    if (!record || !Array.isArray(record.tracks) || record.tracks.length === 0) {
      return null;
    }

    const playableTracks = record.tracks.filter((t) => t.hasStoredBlob);
    if (playableTracks.length === 0) {
      return null;
    }

    return {
      ...record,
      tracks: playableTracks,
    };
  } catch {
    return null;
  }
}

export async function getLocalFolderTrackBlob(trackId: string): Promise<Blob | null> {
  try {
    const db = await openOfflineMediaDb();
    const tx = db.transaction(STORE_BLOBS, 'readonly');
    const blob = (await idbRequest(tx.objectStore(STORE_BLOBS).get(trackId))) as
      | Blob
      | undefined;
    return blob instanceof Blob ? blob : null;
  } catch {
    return null;
  }
}

export async function updateLocalTrackDuration(trackId: string, durationSec: number): Promise<void> {
  if (!Number.isFinite(durationSec) || durationSec <= 0) return;
  const rounded = Math.round(durationSec);
  try {
    const db = await openOfflineMediaDb();
    const tx = db.transaction(STORE_META, 'readwrite');
    const store = tx.objectStore(STORE_META);
    const record = (await idbRequest(
      store.get(ACTIVE_FOLDER_META_KEY)
    )) as LocalFolderMetaRecord | undefined;
    if (!record || !Array.isArray(record.tracks)) return;
    let changed = false;
    const nextTracks = record.tracks.map((t) => {
      if (t.id === trackId && Math.abs((t.durationSec || 0) - rounded) >= 2) {
        changed = true;
        return { ...t, durationSec: rounded };
      }
      return t;
    });
    if (changed) {
      store.put({ ...record, tracks: nextTracks } satisfies LocalFolderMetaRecord);
    }
    await idbTransactionDone(tx);
  } catch {
    // Ignore metadata update errors
  }
}

export async function clearSavedLocalFolder(): Promise<void> {
  folderWriteGeneration++;
  try {
    const db = await openOfflineMediaDb();
    const tx = db.transaction([STORE_META, STORE_BLOBS], 'readwrite');
    tx.objectStore(STORE_META).delete(ACTIVE_FOLDER_META_KEY);
    tx.objectStore(STORE_BLOBS).clear();
    await idbTransactionDone(tx);
  } catch {
    // Ignore clear errors
  }
}

export async function getLocalTrackLyrics(trackId: string): Promise<StoredLocalLyrics | null> {
  if (!trackId) return null;
  try {
    const db = await openOfflineMediaDb();
    const tx = db.transaction(STORE_LYRICS, 'readonly');
    const data = (await idbRequest(tx.objectStore(STORE_LYRICS).get(trackId))) as
      | StoredLocalLyrics
      | undefined;
    if (!data || !Array.isArray(data.lines)) return null;
    if (!data.instrumental && data.lines.length === 0) return null;
    return data;
  } catch {
    return null;
  }
}

export async function saveLocalTrackLyrics(
  trackId: string,
  data: Omit<StoredLocalLyrics, 'savedAt'>
): Promise<void> {
  if (!trackId) return;
  if (!data.instrumental && (!Array.isArray(data.lines) || data.lines.length === 0)) return;
  try {
    const db = await openOfflineMediaDb();
    const tx = db.transaction(STORE_LYRICS, 'readwrite');
    tx.objectStore(STORE_LYRICS).put(
      {
        songTitle: data.songTitle,
        artist: data.artist,
        instrumental: Boolean(data.instrumental),
        sourceType: data.sourceType,
        lines: data.lines,
        savedAt: Date.now(),
      } satisfies StoredLocalLyrics,
      trackId
    );
    await idbTransactionDone(tx);
  } catch {
    // Ignore IDB lyrics save errors
  }
}

export async function deleteLocalTrackLyrics(trackId: string): Promise<void> {
  if (!trackId) return;
  try {
    const db = await openOfflineMediaDb();
    const tx = db.transaction(STORE_LYRICS, 'readwrite');
    tx.objectStore(STORE_LYRICS).delete(trackId);
    await idbTransactionDone(tx);
  } catch {
    // Ignore IDB lyrics delete errors
  }
}
