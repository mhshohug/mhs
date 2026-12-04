import {
  ChangeEvent,
  FormEvent,
  MutableRefObject,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  AudioLines,
  ChevronDown,
  ChevronUp,
  Cloud,
  CloudLightning,
  CloudRain,
  KeyRound,
  Music,
  Pause,
  Play,
  Plus,
  SkipBack,
  SkipForward,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  AudioTrack,
  BIRTHDAY_PLAYLIST,
  NORMAL_PLAYLIST,
} from '../config/siteConfig';
import { AUTHORIZED_BOX_ID } from '../lib/chirkutCrypto';
import {
  CloudMediaItem,
  CloudPlaylistKind,
  deleteCloudMedia,
  formatStorageBytesBn,
  uploadCloudMedia,
} from '../lib/cloudMediaStore';
import { removeCachedSongLyrics } from './SkySongLyrics';
import {
  MusicVisualizer,
  unlockVisualizerAudio,
  VISUALIZER_PRESETS,
} from './MusicVisualizer';
import {
  clearSavedLocalFolder,
  getLocalFolderTrackBlob,
  loadSavedLocalFolderMeta,
  LocalFolderTrackMeta,
  persistLocalFolderInBackground,
  prepareSelectedFolderTracks,
  updateLocalTrackDuration,
} from '../lib/localFolderStore';
import { stormAudio } from '../utils/stormAudio';

function SdCardIcon({ className = 'h-3.5 w-3.5' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M6 3h8l5 5v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z" />
      <path d="M9 7v3" />
      <path d="M12 7v3" />
      <path d="M15 8v2" />
    </svg>
  );
}

export interface AudioPlaybackSync {
  track: AudioTrack | null;
  currentTimeSec: number;
  durationSec: number;
  isPlaying: boolean;
  hasRealFiles: boolean;
  bufferedPct: number;
  isFullyLoaded: boolean;
}

interface AudioPlayerProps {
  isBirthdayMode: boolean;
  isWeatherMode?: boolean;
  weatherHasRain?: boolean;
  weatherHasThunder?: boolean;
  cloudNormalSongs?: CloudMediaItem[];
  cloudBirthdaySongs?: CloudMediaItem[];
  cloudConfigured?: boolean;
  totalCloudBytes?: number;
  activeBoxId?: string | null;
  onRequireAuth?: () => void;
  suspendedByVoiceChat?: boolean;
  onPlaybackSync?: (sync: AudioPlaybackSync) => void;
  seekHandlerRef?: MutableRefObject<((sec: number) => void) | null>;
}

const MELODY_SCALES: Record<AudioTrack['melodyPreset'], number[]> = {
  rain: [220.0, 261.63, 329.63, 349.23, 329.63, 293.66, 261.63, 246.94],
  nostalgia: [261.63, 293.66, 329.63, 392.0, 440.0, 392.0, 329.63, 293.66],
  starlight: [293.66, 349.23, 440.0, 523.25, 440.0, 392.0, 349.23, 329.63],
  devotion: [246.94, 293.66, 369.99, 440.0, 392.0, 369.99, 293.66, 246.94],
  birthday_chime: [
    261.63, 261.63, 293.66, 261.63, 349.23, 329.63,
    261.63, 261.63, 293.66, 261.63, 392.0, 349.23,
    261.63, 261.63, 523.25, 440.0, 349.23, 329.63, 293.66,
    466.16, 466.16, 440.0, 349.23, 392.0, 349.23,
  ],
  birthday_waltz: [329.63, 392.0, 440.0, 523.25, 493.88, 440.0, 392.0, 329.63],
};

interface ResolvedPlaylist {
  tracks: AudioTrack[];
  hasRealFiles: boolean;
}

async function resolveFolderPlaylist(isBirthdayMode: boolean): Promise<ResolvedPlaylist> {
  const folder = isBirthdayMode ? './audio/birthday' : './audio/normal';
  const fallbackList = isBirthdayMode ? BIRTHDAY_PLAYLIST : NORMAL_PLAYLIST;
  const candidateTracks: AudioTrack[] = [...fallbackList];

  const extraFiles = isBirthdayMode
    ? ['birthday-3.mp3', 'birthday-4.mp3', '1.mp3', '2.mp3', '3.mp3']
    : ['song-5.mp3', 'song-6.mp3', '1.mp3', '2.mp3', '3.mp3', '4.mp3'];

  extraFiles.forEach((file, idx) => {
    const src = `${folder}/${file}`;
    if (!candidateTracks.some((t) => t.src === src)) {
      candidateTracks.push({
        id: `extra-${isBirthdayMode ? 'bday' : 'norm'}-${idx}`,
        title: file.replace(/\.[^.]+$/, '').replace(/[-_]/g, ' '),
        subtitle: isBirthdayMode ? 'জন্মদিনের বিশেষ সুর' : 'স্বাভাবিক প্লেলিস্ট',
        src,
        melodyPreset: isBirthdayMode ? 'birthday_chime' : 'rain',
        durationSec: 200,
      });
    }
  });

  try {
    const manifestRes = await fetch(`${folder}/manifest.json`, { cache: 'no-store' });
    const ct = manifestRes.headers.get('content-type') || '';
    if (manifestRes.ok && ct.includes('application/json')) {
      const items = (await manifestRes.json()) as Array<string | { title?: string; file?: string; src?: string }>;
      if (Array.isArray(items)) {
        items.forEach((item, idx) => {
          const file = typeof item === 'string' ? item : item?.file || item?.src;
          if (!file) return;
          const src = file.startsWith('./') || file.startsWith('/') ? file : `${folder}/${file}`;
          if (!candidateTracks.some((t) => t.src === src)) {
            candidateTracks.unshift({
              id: `custom-${isBirthdayMode ? 'bday' : 'norm'}-${idx}`,
              title:
                typeof item === 'object' && item?.title
                  ? item.title
                  : file.replace(/\.[^.]+$/, '').replace(/[-_]/g, ' '),
              subtitle: isBirthdayMode ? 'জন্মদিনের বিশেষ সুর' : 'স্বাভাবিক প্লেলিস্ট',
              src,
              melodyPreset: isBirthdayMode ? 'birthday_chime' : 'rain',
              durationSec: 200,
            });
          }
        });
      }
    }
  } catch {
    // Ignore invalid/missing manifest
  }

  const existingRealTracks: AudioTrack[] = [];
  const seenSrcs = new Set<string>();

  try {
    const mediaRes = await fetch('/api/media/list', { cache: 'no-store' });
    if (mediaRes.ok) {
      const mediaData = (await mediaRes.json()) as {
        normalAudio?: Array<{ src: string; filename: string }>;
        birthdayAudio?: Array<{ src: string; filename: string }>;
      };
      const serverTracks = isBirthdayMode ? mediaData.birthdayAudio : mediaData.normalAudio;
      if (Array.isArray(serverTracks)) {
        serverTracks.forEach((item, idx) => {
          if (!item.src || seenSrcs.has(item.src)) return;
          seenSrcs.add(item.src);
          existingRealTracks.push({
            id: `folder-audio-${isBirthdayMode ? 'bday' : 'norm'}-${idx}`,
            title: item.filename.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' '),
            subtitle: isBirthdayMode ? 'জন্মদিনের বিশেষ সুর' : 'স্বাভাবিক প্লেলিস্ট',
            src: item.src,
            melodyPreset: isBirthdayMode ? 'birthday_chime' : 'rain',
            durationSec: 200,
          });
        });
      }
    }
  } catch {
    // Ignore and fall back to HEAD scan
  }

  await Promise.all(
    candidateTracks.map(async (track) => {
      if (seenSrcs.has(track.src)) return;
      try {
        const res = await fetch(track.src, { method: 'HEAD' });
        const ct = res.headers.get('content-type') || '';
        if (res.ok && ct.startsWith('audio/')) {
          seenSrcs.add(track.src);
          existingRealTracks.push(track);
        }
      } catch {
        // File not uploaded yet
      }
    })
  );

  if (existingRealTracks.length > 0) {
    return { tracks: existingRealTracks, hasRealFiles: true };
  }

  return { tracks: fallbackList, hasRealFiles: false };
}

export function AudioPlayer({
  isBirthdayMode,
  isWeatherMode = false,
  cloudNormalSongs = [],
  cloudBirthdaySongs = [],
  cloudConfigured = false,
  totalCloudBytes = 0,
  activeBoxId = null,
  onRequireAuth,
  suspendedByVoiceChat = false,
  onPlaybackSync,
  seekHandlerRef,
}: AudioPlayerProps) {
  const isWorkspaceBypassPin = Boolean(activeBoxId && activeBoxId !== AUTHORIZED_BOX_ID);
  const [folderPlaylist, setFolderPlaylist] = useState<ResolvedPlaylist>(() => ({
    tracks: isBirthdayMode ? BIRTHDAY_PLAYLIST : NORMAL_PLAYLIST,
    hasRealFiles: false,
  }));
  const [trackIndex, setTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isExpanded, setIsExpanded] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [bufferedPct, setBufferedPct] = useState(0);
  const [isFullyLoaded, setIsFullyLoaded] = useState(false);
  const [audioUnlocked, setAudioUnlocked] = useState(() => stormAudio.isUnlocked());
  const [rainMuted, setRainMuted] = useState(() => stormAudio.getRainMuted());
  const [thunderMuted, setThunderMuted] = useState(() => stormAudio.getThunderMuted());

  // Song upload UI state
  const [showUploadPanel, setShowUploadPanel] = useState(false);
  const [songFile, setSongFile] = useState<File | null>(null);
  const [songTitle, setSongTitle] = useState('');
  const [songSubtitle, setSongSubtitle] = useState('');
  const [songPlaylistKind, setSongPlaylistKind] = useState<CloudPlaylistKind>(() =>
    isBirthdayMode ? 'birthday' : 'normal'
  );
  const [songPin, setSongPin] = useState('');
  const [songUploadError, setSongUploadError] = useState<string | null>(null);
  const [songNotice, setSongNotice] = useState<string | null>(null);
  const [isUploadingSong, setIsUploadingSong] = useState(false);

  // Song PIN-protected delete state
  const [deleteTarget, setDeleteTarget] = useState<AudioTrack | null>(null);
  const [deletePin, setDeletePin] = useState('');
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [isDeletingSong, setIsDeletingSong] = useState(false);

  // Offline phone/SD card folder state
  const [localFolderName, setLocalFolderName] = useState<string | null>(null);
  const [localFolderTracks, setLocalFolderTracks] = useState<LocalFolderTrackMeta[]>([]);

  // Audio-reactive music visualizer state (36 presets + off)
  const [showVisualizerPanel, setShowVisualizerPanel] = useState(false);
  const [visualizerPresetId, setVisualizerPresetId] = useState<string | null>(() => {
    if (typeof window === 'undefined') return null;
    try {
      const saved = window.localStorage.getItem('vtr_visualizer_preset_v1');
      return saved && VISUALIZER_PRESETS.some((p) => p.id === saved) ? saved : null;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      if (visualizerPresetId) {
        window.localStorage.setItem('vtr_visualizer_preset_v1', visualizerPresetId);
      } else {
        window.localStorage.removeItem('vtr_visualizer_preset_v1');
      }
    } catch {
      // Ignore storage errors
    }
  }, [visualizerPresetId]);

  useEffect(() => {
    setSongPlaylistKind(isBirthdayMode ? 'birthday' : 'normal');
  }, [isBirthdayMode]);

  const toggleRain = () => {
    const next = !rainMuted;
    setRainMuted(next);
    stormAudio.setRainMuted(next);
  };

  const toggleThunder = () => {
    const next = !thunderMuted;
    setThunderMuted(next);
    stormAudio.setThunderMuted(next);
  };

  const audioElRef = useRef<HTMLAudioElement | null>(null);
  const synthTimerRef = useRef<number | null>(null);
  const noteIdxRef = useRef(0);
  const blobCacheRef = useRef<Map<string, string>>(new Map());
  const sdFolderInputRef = useRef<HTMLInputElement | null>(null);
  const sessionLocalFilesRef = useRef<Map<string, File>>(new Map());
  const failedLocalTracksRef = useRef<Set<string>>(new Set());
  const seekingUntilRef = useRef<number>(0);
  const lastSeekTargetRef = useRef<number | null>(null);
  const pendingSeekSecRef = useRef<number | null>(null);
  const onPlaybackSyncRef = useRef(onPlaybackSync);
  onPlaybackSyncRef.current = onPlaybackSync;

  useEffect(() => {
    const cache = blobCacheRef.current;
    return () => {
      cache.forEach((blobUrl) => {
        try {
          URL.revokeObjectURL(blobUrl);
        } catch {
          // Ignore revoke errors
        }
      });
      cache.clear();
    };
  }, []);

  // Discover real songs inside public/audio/normal or public/audio/birthday automatically
  useEffect(() => {
    let active = true;
    setTrackIndex(0);
    setElapsedSec(0);
    setIsPlaying(true);
    resolveFolderPlaylist(isBirthdayMode).then((result) => {
      if (active) {
        setFolderPlaylist(result);
      }
    });
    return () => {
      active = false;
    };
  }, [isBirthdayMode]);

  // Restore saved offline phone/SD folder songs from IndexedDB on mount
  useEffect(() => {
    let active = true;
    loadSavedLocalFolderMeta().then((saved) => {
      if (!active || !saved) return;
      setLocalFolderName(saved.folderName);
      setLocalFolderTracks(saved.tracks);
      setTrackIndex(0);
      setElapsedSec(0);
    });
    return () => {
      active = false;
    };
  }, []);

  // Merge local SD/phone folder songs + cloud songs + local real files
  const { playlist, hasRealFiles } = useMemo(() => {
    const activeCloud = isBirthdayMode ? cloudBirthdaySongs : cloudNormalSongs;
    const cloudTracks: AudioTrack[] = activeCloud.map((item) => ({
      id: item.id,
      title: item.title,
      subtitle:
        item.subtitle || (isBirthdayMode ? 'জন্মদিনের বিশেষ সুর' : 'ক্লাউড প্লেলিস্ট'),
      src: item.url,
      melodyPreset: isBirthdayMode ? 'birthday_chime' : 'rain',
      durationSec: item.durationSec && item.durationSec > 0 ? item.durationSec : 210,
      isCloud: true,
      cloudItem: item,
    }));

    const sdTracks: AudioTrack[] = localFolderTracks.map((item) => ({
      id: item.id,
      title: item.title,
      subtitle: localFolderName ? `SD/ফোন · ${localFolderName}` : 'SD/ফোন ফোল্ডার',
      src: `local-sd://${item.id}`,
      melodyPreset: isBirthdayMode ? 'birthday_chime' : 'rain',
      durationSec: item.durationSec > 0 ? item.durationSec : 200,
      isLocal: true,
      isVideo: item.isVideo,
      lyricsKey: item.id,
    }));

    if (sdTracks.length > 0) {
      return { playlist: sdTracks, hasRealFiles: true };
    }

    if (cloudTracks.length > 0) {
      const merged = folderPlaylist.hasRealFiles
        ? [...cloudTracks, ...folderPlaylist.tracks]
        : cloudTracks;
      return { playlist: merged, hasRealFiles: true };
    }

    return {
      playlist: folderPlaylist.tracks,
      hasRealFiles: folderPlaylist.hasRealFiles,
    };
  }, [
    isBirthdayMode,
    cloudBirthdaySongs,
    cloudNormalSongs,
    folderPlaylist,
    localFolderTracks,
    localFolderName,
  ]);

  useEffect(() => {
    if (trackIndex >= playlist.length) {
      setTrackIndex(0);
      setElapsedSec(0);
    }
  }, [playlist.length, trackIndex]);

  useEffect(() => {
    return stormAudio.onUnlockChange((unlocked) => {
      setAudioUnlocked(unlocked);
    });
  }, []);

  const currentTrack = playlist[trackIndex % playlist.length];

  const stopSynth = useCallback(() => {
    if (synthTimerRef.current !== null) {
      window.clearInterval(synthTimerRef.current);
      synthTimerRef.current = null;
    }
  }, []);

  const startSynth = useCallback(
    (track: AudioTrack) => {
      stopSynth();
      const scale = MELODY_SCALES[track.melodyPreset];
      const isBirthdayTune =
        track.melodyPreset === 'birthday_chime' || track.melodyPreset === 'birthday_waltz';
      noteIdxRef.current = 0;

      const intervalMs = track.melodyPreset === 'birthday_chime' ? 540 : 940;
      stormAudio.playMusicNote(scale[0], !isBirthdayTune);
      synthTimerRef.current = window.setInterval(() => {
        noteIdxRef.current = (noteIdxRef.current + 1) % scale.length;
        stormAudio.playMusicNote(scale[noteIdxRef.current], !isBirthdayTune);
      }, intervalMs);
    },
    [stopSynth]
  );

  const handleNext = useCallback(() => {
    setElapsedSec(0);
    setTrackIndex((prev) => (prev + 1) % playlist.length);
  }, [playlist.length]);

  const handlePrev = useCallback(() => {
    setElapsedSec(0);
    setTrackIndex((prev) => (prev - 1 + playlist.length) % playlist.length);
  }, [playlist.length]);

  const resolveLocalTrackBlobUrl = useCallback(async (track: AudioTrack): Promise<string | null> => {
    const existing = blobCacheRef.current.get(track.src);
    if (existing) return existing;

    const sessionFile = sessionLocalFilesRef.current.get(track.id);
    const blob = sessionFile || (await getLocalFolderTrackBlob(track.id));
    if (!blob) return null;

    const blobUrl = URL.createObjectURL(blob);
    const activeAudioSrc = audioElRef.current?.getAttribute('data-src');
    if (blobCacheRef.current.size >= 3) {
      for (const oldestKey of blobCacheRef.current.keys()) {
        if (oldestKey !== track.src && oldestKey !== activeAudioSrc) {
          const oldUrl = blobCacheRef.current.get(oldestKey);
          blobCacheRef.current.delete(oldestKey);
          if (oldUrl) {
            try {
              URL.revokeObjectURL(oldUrl);
            } catch {
              // Ignore revoke errors
            }
          }
          break;
        }
      }
    }
    blobCacheRef.current.set(track.src, blobUrl);
    return blobUrl;
  }, []);

  // Background full-song prefetcher so 100% load state & instant seeking work reliably
  useEffect(() => {
    if (!currentTrack) {
      setBufferedPct(0);
      setIsFullyLoaded(false);
      return;
    }

    if (!hasRealFiles) {
      setBufferedPct(100);
      setIsFullyLoaded(true);
      return;
    }

    const src = currentTrack.src;
    const cached = blobCacheRef.current.get(src);
    if (cached) {
      setBufferedPct(100);
      setIsFullyLoaded(true);
      return;
    }

    if (currentTrack.isLocal) {
      let active = true;
      setBufferedPct(0);
      setIsFullyLoaded(false);
      void resolveLocalTrackBlobUrl(currentTrack).then((url) => {
        if (!active) return;
        if (url) {
          setBufferedPct(100);
          setIsFullyLoaded(true);
        }
      });
      return () => {
        active = false;
      };
    }

    setBufferedPct(0);
    setIsFullyLoaded(false);

    const controller = new AbortController();
    let active = true;

    const prefetchSong = async () => {
      try {
        const res = await fetch(src, { signal: controller.signal });
        if (!res.ok) return;

        const contentType = res.headers.get('content-type') || 'audio/mpeg';
        const contentLength = Number(res.headers.get('content-length') || 0);
        const reader = res.body?.getReader();

        if (!reader) {
          const blob = await res.blob();
          if (!active) return;
          const blobUrl = URL.createObjectURL(blob);
          if (blobCacheRef.current.size >= 4) {
            const oldestKey = blobCacheRef.current.keys().next().value;
            if (oldestKey && oldestKey !== src) {
              const oldUrl = blobCacheRef.current.get(oldestKey);
              blobCacheRef.current.delete(oldestKey);
              if (oldUrl) URL.revokeObjectURL(oldUrl);
            }
          }
          blobCacheRef.current.set(src, blobUrl);
          setBufferedPct(100);
          setIsFullyLoaded(true);
          return;
        }

        const chunks: BlobPart[] = [];
        let received = 0;
        let lastReportedPct = 0;

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          if (!active) {
            controller.abort();
            return;
          }
          if (value) {
            chunks.push(value);
            received += value.byteLength;
            if (contentLength > 0) {
              const pct = Math.min(99, Math.round((received / contentLength) * 100));
              if (pct >= lastReportedPct + 3) {
                lastReportedPct = pct;
                setBufferedPct(pct);
              }
            }
          }
        }

        if (!active) return;
        const fullBlob = new Blob(chunks, { type: contentType });
        const blobUrl = URL.createObjectURL(fullBlob);
        if (blobCacheRef.current.size >= 4) {
          const oldestKey = blobCacheRef.current.keys().next().value;
          if (oldestKey && oldestKey !== src) {
            const oldUrl = blobCacheRef.current.get(oldestKey);
            blobCacheRef.current.delete(oldestKey);
            if (oldUrl) URL.revokeObjectURL(oldUrl);
          }
        }
        blobCacheRef.current.set(src, blobUrl);
        setBufferedPct(100);
        setIsFullyLoaded(true);
      } catch {
        // Fallback to native audio.buffered/canplaythrough listeners if fetch is aborted or CORS-restricted
      }
    };

    void prefetchSong();

    return () => {
      active = false;
      controller.abort();
    };
  }, [currentTrack, hasRealFiles, resolveLocalTrackBlobUrl]);

  // Play / Pause / Auto-play songs strictly independently of Rain & Thunder sound
  useEffect(() => {
    const audio = audioElRef.current;
    if (!audio || !currentTrack) return;

    stopSynth();

    if (!isPlaying || suspendedByVoiceChat) {
      audio.pause();
      return;
    }

    let cancelled = false;

    const startPlayback = async () => {
      if (hasRealFiles) {
        if (audio.getAttribute('data-src') !== currentTrack.src) {
          let cachedBlob: string | null = blobCacheRef.current.get(currentTrack.src) || null;
          if (currentTrack.isLocal && !cachedBlob) {
            cachedBlob = await resolveLocalTrackBlobUrl(currentTrack);
            if (cancelled) return;
            if (!cachedBlob) return;
          }
          audio.src = cachedBlob || currentTrack.src;
          audio.setAttribute('data-src', currentTrack.src);
          if (cachedBlob) {
            audio.setAttribute('data-blob-src', cachedBlob);
          } else {
            audio.removeAttribute('data-blob-src');
          }
        }
        audio.volume = 0.95;
        try {
          await audio.play();
        } catch {
          // Will resume automatically when audioUnlocked updates after user gesture
        }
      } else {
        audio.pause();
        if (audioUnlocked && !cancelled) {
          startSynth(currentTrack);
        }
      }
    };

    void startPlayback();

    return () => {
      cancelled = true;
      stopSynth();
    };
  }, [
    currentTrack,
    hasRealFiles,
    isPlaying,
    suspendedByVoiceChat,
    audioUnlocked,
    startSynth,
    stopSynth,
    resolveLocalTrackBlobUrl,
  ]);

  const updateAudioBufferFallback = useCallback(() => {
    const audio = audioElRef.current;
    if (!audio || !hasRealFiles) return;
    if (currentTrack && blobCacheRef.current.has(currentTrack.src)) {
      setBufferedPct(100);
      setIsFullyLoaded(true);
      return;
    }
    const dur = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : 0;
    if (dur > 0 && audio.buffered.length > 0) {
      const bufferedEnd = audio.buffered.end(audio.buffered.length - 1);
      const pct = Math.min(100, Math.round((bufferedEnd / dur) * 100));
      setBufferedPct((prev) => Math.max(prev, pct));
      if (pct >= 98) {
        setIsFullyLoaded(true);
        setBufferedPct(100);
      }
    }
  }, [hasRealFiles, currentTrack]);

  const emitPlaybackSync = useCallback(
    (force = false) => {
      const cb = onPlaybackSyncRef.current;
      if (!cb) return;
      const audio = audioElRef.current;
      const realDur =
        hasRealFiles && audio && Number.isFinite(audio.duration) && audio.duration > 0
          ? audio.duration
          : currentTrack?.durationSec || 0;

      const isActivelySeeking =
        !force && (Date.now() < seekingUntilRef.current || Boolean(audio?.seeking));

      const currentTimeSec = isActivelySeeking && lastSeekTargetRef.current !== null
        ? lastSeekTargetRef.current
        : hasRealFiles && audio && Number.isFinite(audio.currentTime)
          ? audio.currentTime
          : elapsedSec;

      cb({
        track: currentTrack || null,
        currentTimeSec,
        durationSec: realDur,
        isPlaying: hasRealFiles && audio ? !audio.paused && isPlaying : isPlaying,
        hasRealFiles,
        bufferedPct,
        isFullyLoaded,
      });
    },
    [currentTrack, hasRealFiles, isPlaying, elapsedSec, bufferedPct, isFullyLoaded]
  );

  const emitPlaybackSyncRef = useRef(emitPlaybackSync);
  emitPlaybackSyncRef.current = emitPlaybackSync;

  // Sync seekHandlerRef so external thin scrubber line directly controls this <audio> / synth
  const seekToSec = useCallback(
    (rawSec: number) => {
      const audio = audioElRef.current;
      const dur =
        hasRealFiles && audio && Number.isFinite(audio.duration) && audio.duration > 0
          ? audio.duration
          : currentTrack?.durationSec || 0;
      const maxDur = dur > 0 ? dur : Math.max(rawSec, 0);
      const clamped = Math.max(0, Math.min(maxDur, rawSec));

      seekingUntilRef.current = Date.now() + 900;
      lastSeekTargetRef.current = clamped;

      if (hasRealFiles && audio && currentTrack) {
        const cachedBlob = blobCacheRef.current.get(currentTrack.src);
        let isInSeekable = false;
        try {
          for (let i = 0; i < audio.seekable.length; i++) {
            if (clamped >= audio.seekable.start(i) && clamped <= audio.seekable.end(i)) {
              isInSeekable = true;
              break;
            }
          }
        } catch {
          isInSeekable = false;
        }

        if (
          cachedBlob &&
          audio.getAttribute('data-blob-src') !== cachedBlob &&
          (!isInSeekable || audio.readyState < 2)
        ) {
          const wasPlaying = isPlaying && !suspendedByVoiceChat;
          pendingSeekSecRef.current = clamped;
          audio.src = cachedBlob;
          audio.setAttribute('data-src', currentTrack.src);
          audio.setAttribute('data-blob-src', cachedBlob);
          audio.load();
          const onMeta = () => {
            audio.removeEventListener('loadedmetadata', onMeta);
            const target = pendingSeekSecRef.current ?? clamped;
            pendingSeekSecRef.current = null;
            const actualDur =
              Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : target;
            audio.currentTime = Math.min(target, actualDur);
            if (wasPlaying) {
              audio.play().catch(() => {});
            }
          };
          audio.addEventListener('loadedmetadata', onMeta);
        } else if (audio.readyState >= 1) {
          audio.currentTime = clamped;
        } else {
          pendingSeekSecRef.current = clamped;
        }
      }

      setElapsedSec(Math.floor(clamped));
      if (onPlaybackSyncRef.current) {
        onPlaybackSyncRef.current({
          track: currentTrack || null,
          currentTimeSec: clamped,
          durationSec: dur,
          isPlaying: hasRealFiles && audio ? !audio.paused && isPlaying : isPlaying,
          hasRealFiles,
          bufferedPct,
          isFullyLoaded,
        });
      }
    },
    [hasRealFiles, currentTrack, isPlaying, suspendedByVoiceChat, bufferedPct, isFullyLoaded]
  );

  useEffect(() => {
    if (!seekHandlerRef) return;
    seekHandlerRef.current = seekToSec;
    return () => {
      seekHandlerRef.current = null;
    };
  }, [seekHandlerRef, seekToSec]);

  // Notify parent whenever load status or playback state changes
  useEffect(() => {
    emitPlaybackSync();
  }, [bufferedPct, isFullyLoaded, isPlaying, currentTrack, emitPlaybackSync]);

  useEffect(() => {
    if (!isPlaying || suspendedByVoiceChat || !currentTrack) return;
    const timer = window.setInterval(() => {
      if (typeof document !== 'undefined' && document.hidden) return;
      if (hasRealFiles && audioElRef.current && !audioElRef.current.paused) {
        if (Date.now() >= seekingUntilRef.current && !audioElRef.current.seeking) {
          const cur = audioElRef.current.currentTime;
          const floored = Math.floor(cur);
          setElapsedSec((prev) => (prev === floored ? prev : floored));
          emitPlaybackSyncRef.current();
        }
      } else if (!hasRealFiles && audioUnlocked) {
        setElapsedSec((prev) => {
          const next = prev + 1;
          if (next >= currentTrack.durationSec) {
            handleNext();
            return 0;
          }
          return next;
        });
      }
    }, hasRealFiles ? 400 : 1000);
    return () => window.clearInterval(timer);
  }, [isPlaying, suspendedByVoiceChat, hasRealFiles, audioUnlocked, currentTrack, handleNext]);

  const handleSongFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    setSongUploadError(null);
    if (!file) {
      setSongFile(null);
      return;
    }
    if (file.size > 30 * 1024 * 1024) {
      setSongUploadError('গানের ফাইল ৩০ মেগাবাইটের চেয়ে ছোট হতে হবে।');
      setSongFile(null);
      return;
    }
    setSongFile(file);
    if (!songTitle.trim()) {
      setSongTitle(file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').slice(0, 80));
    }
  };

  const handleSongUploadSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (isUploadingSong) return;
    if (!activeBoxId) {
      setSongUploadError('গান আপলোড করতে প্রথমে সাইন ইন করুন।');
      return;
    }
    if (!songFile) {
      setSongUploadError('প্রথমে একটি গানের ফাইল (MP3/M4A/WAV) বাছুন।');
      return;
    }

    setSongUploadError(null);
    setIsUploadingSong(true);
    try {
      await uploadCloudMedia({
        boxId: activeBoxId,
        kind: 'song',
        fileOrBlob: songFile,
        pin: isWorkspaceBypassPin ? undefined : songPin,
        title: songTitle,
        subtitle: songSubtitle,
        playlistKind: songPlaylistKind,
      });

      setSongFile(null);
      setSongTitle('');
      setSongSubtitle('');
      setSongPin('');
      setShowUploadPanel(false);
      if ((songPlaylistKind === 'birthday') === isBirthdayMode) {
        setTrackIndex(0);
        setElapsedSec(0);
        setIsPlaying(true);
      }
      setSongNotice('গানটি ক্লাউডে সফলভাবে যুক্ত হয়েছে।');
      window.setTimeout(() => setSongNotice(null), 3500);
    } catch (err) {
      setSongUploadError(err instanceof Error ? err.message : 'গান আপলোড করা যায়নি।');
    } finally {
      setIsUploadingSong(false);
    }
  };

  const handleConfirmDeleteSong = async (e: FormEvent) => {
    e.preventDefault();
    if (!deleteTarget?.cloudItem || isDeletingSong) return;

    setDeleteError(null);
    setIsDeletingSong(true);
    try {
      await deleteCloudMedia({
        boxId: activeBoxId || deleteTarget.cloudItem.boxId,
        item: deleteTarget.cloudItem,
        pin: isWorkspaceBypassPin ? undefined : deletePin,
      });
      removeCachedSongLyrics(deleteTarget.src, deleteTarget.title);
      if (currentTrack?.id === deleteTarget.id && audioElRef.current) {
        audioElRef.current.pause();
        audioElRef.current.removeAttribute('data-src');
        setTrackIndex(0);
        setElapsedSec(0);
      }
      setDeleteTarget(null);
      setDeletePin('');
      setSongNotice('গানটি ক্লাউড থেকে মুছে ফেলা হয়েছে।');
      window.setTimeout(() => setSongNotice(null), 3500);
    } catch (err) {
      setDeleteError(err instanceof Error ? err.message : 'গানটি মুছে ফেলা যায়নি।');
    } finally {
      setIsDeletingSong(false);
    }
  };

  const handleSdFolderChange = (e: ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const { folderName, tracks, fileById } = prepareSelectedFolderTracks(files);
    e.target.value = '';

    if (tracks.length === 0) {
      setSongNotice('সিলেক্ট করা ফোল্ডারে কোনো অডিও বা ভিডিও গান পাওয়া যায়নি।');
      window.setTimeout(() => setSongNotice(null), 4000);
      return;
    }

    // Revoke previous local-sd:// blob URLs cleanly
    for (const [k, url] of blobCacheRef.current.entries()) {
      if (k.startsWith('local-sd://')) {
        blobCacheRef.current.delete(k);
        try {
          URL.revokeObjectURL(url);
        } catch {
          // Ignore revoke errors
        }
      }
    }

    failedLocalTracksRef.current.clear();
    sessionLocalFilesRef.current = fileById;

    // Pre-create first track blob URL synchronously for instant playback
    const firstFile = fileById.get(tracks[0].id);
    if (firstFile) {
      blobCacheRef.current.set(`local-sd://${tracks[0].id}`, URL.createObjectURL(firstFile));
    }

    setLocalFolderName(folderName);
    setLocalFolderTracks(tracks);
    setShowUploadPanel(false);
    setDeleteTarget(null);
    setSongUploadError(null);
    setTrackIndex(0);
    setElapsedSec(0);
    setIsPlaying(true);

    setSongNotice(`${folderName} থেকে ${tracks.length}টি গান অফলাইন প্লেলিস্টে যুক্ত হয়েছে।`);
    window.setTimeout(() => setSongNotice(null), 4000);

    void persistLocalFolderInBackground({ folderName, tracks, fileById }).then((res) => {
      if (res.skippedCount > 0 && res.savedBlobCount > 0) {
        setSongNotice(
          `${folderName}: ${res.savedBlobCount}টি গান অফলাইনে সেভ হয়েছে (বড় কিছু ফাইল শুধু এই সেশনে চলবে)।`
        );
        window.setTimeout(() => setSongNotice(null), 4500);
      }
    });
  };

  const handleClearSdFolder = () => {
    void clearSavedLocalFolder();
    sessionLocalFilesRef.current.clear();
    failedLocalTracksRef.current.clear();
    for (const [k, url] of blobCacheRef.current.entries()) {
      if (k.startsWith('local-sd://')) {
        blobCacheRef.current.delete(k);
        try {
          URL.revokeObjectURL(url);
        } catch {
          // Ignore revoke errors
        }
      }
    }
    if (currentTrack?.isLocal && audioElRef.current) {
      audioElRef.current.pause();
      audioElRef.current.removeAttribute('data-src');
      audioElRef.current.removeAttribute('data-blob-src');
    }
    setLocalFolderName(null);
    setLocalFolderTracks([]);
    setTrackIndex(0);
    setElapsedSec(0);
    setSongNotice('ফোন/SD ফোল্ডার তালিকা থেকে সরানো হয়েছে।');
    window.setTimeout(() => setSongNotice(null), 3000);
  };

  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const activeVisualizerPreset = useMemo(
    () => VISUALIZER_PRESETS.find((p) => p.id === visualizerPresetId) || null,
    [visualizerPresetId]
  );

  const visualizerPlayback = useMemo<AudioPlaybackSync>(() => {
    const audio = audioElRef.current;
    const realDur =
      hasRealFiles && audio && Number.isFinite(audio.duration) && audio.duration > 0
        ? audio.duration
        : currentTrack?.durationSec || 0;
    const curSec =
      hasRealFiles && audio && Number.isFinite(audio.currentTime)
        ? audio.currentTime
        : elapsedSec;
    return {
      track: currentTrack || null,
      currentTimeSec: curSec,
      durationSec: realDur,
      isPlaying: Boolean(isPlaying && !suspendedByVoiceChat),
      hasRealFiles,
      bufferedPct,
      isFullyLoaded,
    };
  }, [currentTrack, hasRealFiles, elapsedSec, isPlaying, suspendedByVoiceChat, bufferedPct, isFullyLoaded]);

  return (
    <>
      <MusicVisualizer
        presetId={visualizerPresetId}
        playback={visualizerPlayback}
        audioElRef={audioElRef}
        suspended={suspendedByVoiceChat}
      />

      <aside
        aria-label="গানের প্লেয়ার"
        className={
          suspendedByVoiceChat
            ? 'hidden'
            : 'fixed bottom-2.5 right-2.5 z-40 flex max-w-[calc(100vw-20px)] flex-col items-end gap-2 sm:bottom-4 sm:right-4'
        }
      >
      <input
        ref={sdFolderInputRef}
        type="file"
        multiple
        // @ts-expect-error webkitdirectory & directory enable folder picking on Android Chrome and desktop browsers
        webkitdirectory=""
        directory=""
        onChange={handleSdFolderChange}
        className="hidden"
      />
      <audio
        ref={audioElRef}
        crossOrigin="anonymous"
        onEnded={handleNext}
        onTimeUpdate={() => emitPlaybackSync()}
        onLoadedMetadata={() => {
          const audio = audioElRef.current;
          if (audio && pendingSeekSecRef.current !== null) {
            const target = pendingSeekSecRef.current;
            pendingSeekSecRef.current = null;
            audio.currentTime = target;
          }
          if (
            audio &&
            currentTrack?.isLocal &&
            Number.isFinite(audio.duration) &&
            audio.duration > 0
          ) {
            const roundedDur = Math.round(audio.duration);
            if (Math.abs(currentTrack.durationSec - roundedDur) >= 2) {
              setLocalFolderTracks((prev) =>
                prev.map((item) =>
                  item.id === currentTrack.id ? { ...item, durationSec: roundedDur } : item
                )
              );
              void updateLocalTrackDuration(currentTrack.id, roundedDur);
            }
          }
          updateAudioBufferFallback();
          emitPlaybackSync(true);
        }}
        onError={() => {
          if (!currentTrack?.isLocal) return;
          failedLocalTracksRef.current.add(currentTrack.id);
          if (playlist.length > 1 && failedLocalTracksRef.current.size < playlist.length) {
            setSongNotice(`${currentTrack.title} প্লে করা যায়নি — পরের গান চলছে।`);
            window.setTimeout(() => setSongNotice(null), 3000);
            handleNext();
          }
        }}
        onProgress={() => {
          updateAudioBufferFallback();
        }}
        onCanPlayThrough={() => {
          if (hasRealFiles) {
            setBufferedPct(100);
            setIsFullyLoaded(true);
          }
        }}
        onSeeked={() => {
          seekingUntilRef.current = 0;
          lastSeekTargetRef.current = null;
          if (audioElRef.current) {
            setElapsedSec(Math.floor(audioElRef.current.currentTime));
          }
          emitPlaybackSync(true);
        }}
        onPlay={() => emitPlaybackSync(true)}
        onPause={() => emitPlaybackSync(true)}
        preload="auto"
      />

      {isExpanded && (
        <div className="w-76 max-w-[calc(100vw-20px)] rounded-xl border border-white/12 bg-[#080c16]/95 p-3 shadow-2xl backdrop-blur-md">
          <div className="mb-2 flex items-center justify-between gap-2 border-b border-white/10 pb-2">
            <div className="min-w-0">
              <p className="truncate text-xs font-medium text-sky-200/90">
                {isBirthdayMode ? 'জন্মদিনের গানের প্লেলিস্ট' : 'সাধারণ দিনের গানের প্লেলিস্ট'}
              </p>
              <p className="truncate text-[11px] text-slate-400">
                {totalCloudBytes > 0
                  ? `ক্লাউড: ${formatStorageBytesBn(totalCloudBytes)}`
                  : isBirthdayMode
                    ? 'আজকে তোমার জন্মদিন'
                    : 'একটির পর একটি অটোমেটিক চলবে'}
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                onClick={() => {
                  setShowUploadPanel((v) => !v);
                  setSongUploadError(null);
                  setDeleteTarget(null);
                }}
                className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-medium transition-colors ${
                  showUploadPanel
                    ? 'border-sky-300/50 bg-sky-400/20 text-sky-100'
                    : 'border-white/15 bg-white/5 text-sky-200 hover:bg-white/10'
                }`}
              >
                <Plus className="h-3 w-3" />
                <span>{showUploadPanel ? 'তালিকা' : 'গান যোগ'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setSongUploadError(null);
                  setDeleteTarget(null);
                  sdFolderInputRef.current?.click();
                }}
                title={
                  localFolderTracks.length > 0
                    ? `SD/ফোন ফোল্ডার বদলান (${localFolderName || 'ফোল্ডার'})`
                    : 'ফোন মেমোরি বা SD কার্ডের ফোল্ডার থেকে অফলাইনে গান চালান'
                }
                aria-label="SD কার্ড ফোল্ডার বাছুন"
                className={`flex h-6 w-6 items-center justify-center rounded-lg border transition-colors ${
                  localFolderTracks.length > 0
                    ? 'border-emerald-300/45 bg-emerald-400/20 text-emerald-200 hover:bg-emerald-400/30'
                    : 'border-white/15 bg-white/5 text-sky-200 hover:bg-white/10'
                }`}
              >
                <SdCardIcon className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setIsExpanded(false)}
                className="rounded-md p-1.5 text-slate-400 transition-colors hover:bg-white/10 hover:text-white"
                aria-label="বন্ধ করুন"
              >
                <ChevronDown className="h-4 w-4" />
              </button>
            </div>
          </div>

          {!isBirthdayMode && !isWeatherMode && (
            <div className="mb-2.5 flex items-center gap-2 border-b border-white/10 pb-2.5">
              <button
                type="button"
                onClick={toggleRain}
                className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors ${
                  !rainMuted
                    ? 'border border-sky-400/30 bg-sky-500/20 text-sky-200'
                    : 'border border-white/10 bg-white/5 text-slate-400 hover:text-slate-200'
                }`}
              >
                <CloudRain className="h-3.5 w-3.5 shrink-0" />
                <span>{`বৃষ্টি: ${!rainMuted ? 'চালু' : 'বন্ধ'}`}</span>
              </button>
              <button
                type="button"
                onClick={toggleThunder}
                className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors ${
                  !thunderMuted
                    ? 'border border-amber-400/30 bg-amber-500/20 text-amber-200'
                    : 'border border-white/10 bg-white/5 text-slate-400 hover:text-slate-200'
                }`}
              >
                <CloudLightning className="h-3.5 w-3.5 shrink-0" />
                <span>{`মেঘের গর্জন: ${!thunderMuted ? 'চালু' : 'বন্ধ'}`}</span>
              </button>
            </div>
          )}

          {songNotice && (
            <div className="mb-2 rounded-lg border border-emerald-400/30 bg-emerald-500/15 px-2.5 py-1.5 text-[11px] text-emerald-200">
              {songNotice}
            </div>
          )}

          {showUploadPanel ? (
            <form onSubmit={handleSongUploadSubmit} className="space-y-2.5">
              {!activeBoxId && (
                <div className="flex items-center justify-between gap-2 rounded-lg border border-amber-300/30 bg-amber-500/12 px-2.5 py-1.5 text-[10.5px] text-amber-200">
                  <span>গান যোগ করতে আগে সাইন ইন করুন।</span>
                  <button
                    type="button"
                    onClick={() => {
                      setIsExpanded(false);
                      onRequireAuth?.();
                    }}
                    className="shrink-0 rounded-md bg-amber-200 px-2 py-0.5 text-[10px] font-semibold text-slate-950 hover:bg-white"
                  >
                    সাইন ইন
                  </button>
                </div>
              )}

              {!cloudConfigured && (
                <div className="rounded-lg border border-amber-300/25 bg-amber-500/10 px-2.5 py-1.5 text-[10.5px] leading-relaxed text-amber-200">
                  গান ক্লাউডে সেভ করতে AI Studio-র Settings &gt; Secrets-এ Cloudinary কী দিন।
                </div>
              )}

              <div className="grid grid-cols-2 gap-1.5">
                {([
                  ['normal', 'সাধারণ প্লেলিস্ট'],
                  ['birthday', 'জন্মদিনের প্লেলিস্ট'],
                ] as const).map(([kind, label]) => (
                  <button
                    key={kind}
                    type="button"
                    onClick={() => setSongPlaylistKind(kind)}
                    className={`rounded-lg border px-2 py-1.5 text-[11px] font-medium transition-colors ${
                      songPlaylistKind === kind
                        ? 'border-sky-300/50 bg-sky-400/20 text-sky-100'
                        : 'border-white/10 bg-black/30 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <label className="flex cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-dashed border-white/20 bg-black/40 px-3 py-2 text-xs text-slate-200 hover:border-sky-300/60">
                <Upload className="h-3.5 w-3.5 text-sky-300" />
                <span className="truncate">
                  {songFile ? songFile.name : 'অডিও ফাইল বাছুন (MP3/M4A/WAV)'}
                </span>
                <input
                  type="file"
                  accept="audio/*"
                  onChange={handleSongFileChange}
                  className="hidden"
                />
              </label>

              <input
                type="text"
                maxLength={120}
                value={songTitle}
                onChange={(e) => setSongTitle(e.target.value)}
                placeholder="গানের নাম..."
                className="w-full rounded-lg border border-white/15 bg-black/45 px-2.5 py-1.5 text-xs text-white placeholder:text-slate-500 focus:border-sky-300/60 focus:outline-none"
              />

              <input
                type="text"
                maxLength={120}
                value={songSubtitle}
                onChange={(e) => setSongSubtitle(e.target.value)}
                placeholder="শিল্পী বা ছোট কথা (ঐচ্ছিক)..."
                className="w-full rounded-lg border border-white/15 bg-black/45 px-2.5 py-1.5 text-xs text-white placeholder:text-slate-500 focus:border-sky-300/60 focus:outline-none"
              />

              <div className="flex items-center gap-2">
                {!isWorkspaceBypassPin && (
                  <div className="relative flex-1">
                    <KeyRound className="pointer-events-none absolute left-2.5 top-1/2 h-3 w-3 -translate-y-1/2 text-amber-200/80" />
                    <input
                      type="password"
                      inputMode="numeric"
                      value={songPin}
                      onChange={(e) => {
                        setSongPin(e.target.value);
                        if (songUploadError) setSongUploadError(null);
                      }}
                      placeholder="৪ সংখ্যার পিন..."
                      className="w-full rounded-lg border border-white/15 bg-black/50 py-1.5 pl-7 pr-2.5 text-xs text-white placeholder:text-slate-500 focus:border-amber-200/70 focus:outline-none"
                    />
                  </div>
                )}
                <button
                  type="submit"
                  disabled={isUploadingSong || !activeBoxId}
                  className="ml-auto shrink-0 rounded-lg bg-sky-300 px-3 py-1.5 text-xs font-semibold text-slate-950 hover:bg-sky-200 disabled:opacity-60"
                >
                  {isUploadingSong ? 'আপলোড...' : 'সংরক্ষণ'}
                </button>
              </div>

              {songUploadError && <p className="text-[11px] text-rose-400">{songUploadError}</p>}
            </form>
          ) : (
            <div className="space-y-2">
              {deleteTarget && (
                <form
                  onSubmit={handleConfirmDeleteSong}
                  className="space-y-2 rounded-lg border border-rose-400/35 bg-rose-950/35 p-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-[11px] font-medium text-rose-100">
                      মুছবেন: {deleteTarget.title}?
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setDeleteTarget(null);
                        setDeletePin('');
                        setDeleteError(null);
                      }}
                      className="rounded p-0.5 text-slate-400 hover:bg-white/10 hover:text-white"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                  <div className="flex gap-1.5">
                    {!isWorkspaceBypassPin && (
                      <input
                        type="password"
                        inputMode="numeric"
                        autoFocus
                        value={deletePin}
                        onChange={(e) => {
                          setDeletePin(e.target.value);
                          if (deleteError) setDeleteError(null);
                        }}
                        placeholder="ডিলিট পিন..."
                        className="min-w-0 flex-1 rounded-md border border-rose-300/30 bg-black/50 px-2.5 py-1 text-[11px] text-white placeholder:text-slate-500 focus:border-rose-300 focus:outline-none"
                      />
                    )}
                    <button
                      type="submit"
                      disabled={isDeletingSong}
                      className="ml-auto shrink-0 rounded-md bg-rose-500 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-rose-400 disabled:opacity-60"
                    >
                      {isDeletingSong ? '...' : 'মুছুন'}
                    </button>
                  </div>
                  {deleteError && <p className="text-[10.5px] text-rose-300">{deleteError}</p>}
                </form>
              )}

              {localFolderTracks.length > 0 && (
                <div className="flex items-center justify-between gap-2 rounded-lg border border-emerald-400/25 bg-emerald-500/10 px-2.5 py-1 text-[10.5px] text-emerald-200">
                  <span className="flex min-w-0 items-center gap-1.5">
                    <SdCardIcon className="h-3 w-3 shrink-0 text-emerald-300" />
                    <span className="truncate">
                      {localFolderName || 'SD/ফোন'} ({localFolderTracks.length}টি)
                    </span>
                  </span>
                  <button
                    type="button"
                    onClick={handleClearSdFolder}
                    className="shrink-0 rounded px-1.5 py-0.5 text-[10px] text-emerald-100/80 hover:bg-white/10 hover:text-white"
                    title="SD ফোল্ডার তালিকা থেকে সরান"
                  >
                    সরান
                  </button>
                </div>
              )}

              <ul className="max-h-44 space-y-1 overflow-y-auto pr-1">
                {playlist.map((track, idx) => {
                  const active = idx === trackIndex;
                  const localMeta = track.isLocal
                    ? localFolderTracks.find((t) => t.id === track.id)
                    : undefined;
                  return (
                    <li key={track.id} className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          setTrackIndex(idx);
                          setElapsedSec(0);
                          setIsPlaying(true);
                        }}
                        className={`flex min-w-0 flex-1 items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs transition-colors ${
                          active
                            ? 'bg-white/12 text-white'
                            : 'text-slate-300 hover:bg-white/5 hover:text-white'
                        }`}
                      >
                        <span className="flex min-w-0 items-center gap-1.5 pr-2">
                          {track.isLocal ? (
                            <SdCardIcon className="h-3 w-3 shrink-0 text-emerald-300/85" />
                          ) : track.isCloud ? (
                            <Cloud className="h-3 w-3 shrink-0 text-sky-300/80" />
                          ) : null}
                          <span className="truncate font-medium">{track.title}</span>
                        </span>
                        <span className="font-mono-tabular shrink-0 text-[11px] text-slate-400">
                          {track.isLocal && (!localMeta || localMeta.durationSec <= 0)
                            ? '--:--'
                            : formatTime(track.durationSec)}
                        </span>
                      </button>

                      {track.isCloud && track.cloudItem && (
                        <button
                          type="button"
                          onClick={() => {
                            setDeleteTarget(track);
                            setDeletePin('');
                            setDeleteError(null);
                          }}
                          title="গানটি মুছুন"
                          aria-label={`${track.title} মুছুন`}
                          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-rose-300/20 bg-rose-500/10 text-rose-200 transition-colors hover:bg-rose-500 hover:text-white"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </div>
      )}

      {showVisualizerPanel && (
        <div className="w-76 max-w-[calc(100vw-20px)] rounded-xl border border-white/12 bg-[#080c16]/95 p-2.5 shadow-2xl backdrop-blur-md">
          <div className="mb-2 flex items-center justify-between gap-2 border-b border-white/10 pb-2">
            <div className="min-w-0">
              <p className="truncate text-xs font-medium text-fuchsia-200/95">
                মিউজিক ভিজুলাইজার ({VISUALIZER_PRESETS.length}টি)
              </p>
              <p className="truncate text-[10.5px] text-slate-400">
                {activeVisualizerPreset ? `চালু: ${activeVisualizerPreset.name}` : 'বর্তমানে বন্ধ আছে'}
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-1">
              {visualizerPresetId && (
                <button
                  type="button"
                  onClick={() => setVisualizerPresetId(null)}
                  className="rounded-lg border border-rose-400/30 bg-rose-500/15 px-2 py-1 text-[10.5px] font-medium text-rose-200 transition-colors hover:bg-rose-500/25"
                >
                  বন্ধ করুন
                </button>
              )}
              <button
                type="button"
                onClick={() => setShowVisualizerPanel(false)}
                className="rounded-md p-1 text-slate-400 transition-colors hover:bg-white/10 hover:text-white"
                aria-label="ভিজুলাইজার মেনু বন্ধ করুন"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <div className="grid max-h-52 grid-cols-3 gap-1 overflow-y-auto pr-0.5">
            {VISUALIZER_PRESETS.map((preset) => {
              const selected = preset.id === visualizerPresetId;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => {
                    unlockVisualizerAudio(audioElRef.current);
                    setVisualizerPresetId(selected ? null : preset.id);
                  }}
                  className={`flex items-center gap-1.5 rounded-lg border px-1.5 py-1.5 text-left text-[10.5px] transition-colors ${
                    selected
                      ? 'border-fuchsia-300/60 bg-fuchsia-500/22 font-medium text-white'
                      : 'border-white/10 bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <svg viewBox="0 0 10 10" className="h-2 w-2 shrink-0" aria-hidden="true">
                    <circle cx="5" cy="5" r="4.5" fill={preset.accent} />
                  </svg>
                  <span className="truncate">{preset.name}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div className="flex h-9 items-center gap-1 rounded-xl border border-white/12 bg-[#080c16]/88 px-1.5 shadow-xl backdrop-blur-md">
        <button
          type="button"
          onClick={() => {
            setIsExpanded((v) => !v);
            setShowVisualizerPanel(false);
          }}
          className="flex min-w-0 items-center gap-1 rounded-lg px-1 py-0.5 text-left transition-colors hover:bg-white/5"
        >
          <span
            className="relative flex shrink-0 items-center justify-center"
            title={
              !hasRealFiles || isFullyLoaded
                ? 'গান সম্পূর্ণ লোড হয়েছে'
                : `গান লোড হচ্ছে (${bufferedPct}%)`
            }
          >
            <Music
              className={`h-3.5 w-3.5 shrink-0 transition-colors ${
                !hasRealFiles || isFullyLoaded
                  ? 'text-emerald-300'
                  : 'animate-pulse text-amber-300'
              }`}
            />
            {hasRealFiles && (
              <span
                aria-hidden="true"
                className={`absolute -right-0.5 -top-0.5 h-1.5 w-1.5 rounded-full ${
                  isFullyLoaded
                    ? 'bg-emerald-300 shadow-[0_0_5px_#34d399]'
                    : 'animate-ping bg-amber-300'
                }`}
              />
            )}
          </span>
          <div className="min-w-0 max-w-[58px] sm:max-w-[114px]">
            <p className="truncate text-[10.5px] font-medium leading-tight text-slate-100">
              {currentTrack?.title || 'গান'}
            </p>
            <p className="font-mono-tabular truncate text-[9.5px] leading-tight text-slate-400">
              {formatTime(elapsedSec)} · {isBirthdayMode ? 'জন্মদিন' : 'স্বাভাবিক'}
            </p>
          </div>
          <ChevronUp
            className={`h-3 w-3 shrink-0 text-slate-400 transition-transform ${
              isExpanded ? 'rotate-180' : ''
            }`}
          />
        </button>

        <div className="flex items-center gap-0.5 border-l border-white/10 pl-1">
          {!isBirthdayMode && !isWeatherMode && (
            <>
              <button
                type="button"
                onClick={toggleRain}
                title={!rainMuted ? 'বৃষ্টি বন্ধ করুন' : 'বৃষ্টি চালু করুন'}
                aria-label={!rainMuted ? 'বৃষ্টি বন্ধ করুন' : 'বৃষ্টি চালু করুন'}
                aria-pressed={!rainMuted}
                className={`flex h-6 w-6 items-center justify-center rounded-lg transition-colors ${
                  !rainMuted
                    ? 'bg-sky-500/20 text-sky-300 hover:bg-sky-500/30'
                    : 'text-slate-500 hover:bg-white/10 hover:text-slate-300'
                }`}
              >
                <CloudRain className="h-3.5 w-3.5" />
              </button>

              <button
                type="button"
                onClick={toggleThunder}
                title={!thunderMuted ? 'মেঘের গর্জন বন্ধ করুন' : 'মেঘের গর্জন চালু করুন'}
                aria-label={!thunderMuted ? 'মেঘের গর্জন বন্ধ করুন' : 'মেঘের গর্জন চালু করুন'}
                aria-pressed={!thunderMuted}
                className={`flex h-6 w-6 items-center justify-center rounded-lg transition-colors ${
                  !thunderMuted
                    ? 'bg-amber-500/20 text-amber-300 hover:bg-amber-500/30'
                    : 'text-slate-500 hover:bg-white/10 hover:text-slate-300'
                }`}
              >
                <CloudLightning className="h-3.5 w-3.5" />
              </button>
            </>
          )}

          <button
            type="button"
            onClick={() => {
              unlockVisualizerAudio(audioElRef.current);
              setShowVisualizerPanel((v) => !v);
              setIsExpanded(false);
            }}
            title={
              activeVisualizerPreset
                ? `ভিজুলাইজার: ${activeVisualizerPreset.name}`
                : 'মিউজিক ভিজুলাইজার (৩৬টি প্রিসেট)'
            }
            aria-label="মিউজিক ভিজুলাইজার"
            aria-pressed={Boolean(visualizerPresetId)}
            className={`flex h-6 w-6 items-center justify-center rounded-lg transition-colors ${
              visualizerPresetId
                ? 'bg-fuchsia-500/22 text-fuchsia-300 hover:bg-fuchsia-500/32'
                : 'text-slate-400 hover:bg-white/10 hover:text-slate-200'
            }`}
          >
            <AudioLines className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="flex items-center gap-0.5 border-l border-white/10 pl-1">
          <button
            type="button"
            onClick={handlePrev}
            aria-label="আগের গান"
            className="flex h-6 w-6 items-center justify-center rounded-lg text-slate-300 transition-colors hover:bg-white/10 hover:text-white sm:h-7 sm:w-7"
          >
            <SkipBack className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
          </button>

          <button
            type="button"
            onClick={() => {
              if (visualizerPresetId) unlockVisualizerAudio(audioElRef.current);
              setIsPlaying((p) => !p);
            }}
            aria-label={isPlaying ? 'গান পুশ করুন' : 'গান প্লে করুন'}
            className="flex h-6 w-6 items-center justify-center rounded-lg bg-slate-100 text-slate-950 transition-colors hover:bg-white sm:h-7 sm:w-7"
          >
            {isPlaying ? (
              <Pause className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
            ) : (
              <Play className="h-3 w-3 translate-x-[0.5px] sm:h-3.5 sm:w-3.5" />
            )}
          </button>

          <button
            type="button"
            onClick={handleNext}
            aria-label="পরের গান"
            className="flex h-6 w-6 items-center justify-center rounded-lg text-slate-300 transition-colors hover:bg-white/10 hover:text-white sm:h-7 sm:w-7"
          >
            <SkipForward className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
          </button>
        </div>
      </div>
    </aside>
    </>
  );
}
