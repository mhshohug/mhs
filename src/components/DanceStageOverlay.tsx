import { useEffect, useRef, useState } from 'react';
import { AudioPlaybackSync } from './AudioPlayer';
import {
  applyCoupleChoreographyAndClearance,
  blendSkeletonPoses,
  DanceChoreographyPlan,
  DanceEmotion,
  DanceMoveDef,
  DancerSkeletonPose,
  DanceSectionCue,
  DanceStoryAction,
  evaluateDanceMovePose,
  evaluateIdlePose,
  getDanceMove,
} from '../utils/danceChoreography';
import {
  computeCamera3DTarget,
  computeDuetPartnerPlacement,
  createDanceStage3D,
  createInitialCamera3DState,
  DanceCamera3DState,
  stepCamera3DState,
} from '../utils/danceCharacters3D';

interface DanceStageOverlayProps {
  isVisible: boolean;
  playback: AudioPlaybackSync;
  dayWeight: number;
}

const PLAN_MEMORY_CACHE = new Map<string, DanceChoreographyPlan>();
const SESSION_CACHE_PREFIX = 'vtr_dance_plan_v5_';

function makeTrackCacheKey(track: NonNullable<AudioPlaybackSync['track']>): string {
  return `${track.id}|${track.src || ''}|${track.melodyPreset || ''}|${Math.round(track.durationSec || 0)}`;
}

function readCachedLyricsForTrack(
  track: NonNullable<AudioPlaybackSync['track']>
): Array<{ startSec: number; text: string }> | undefined {
  if (typeof window === 'undefined') return undefined;
  try {
    const basis = track.lyricsKey || track.src || '';
    const key = `vtr_lyrics_v4:${basis}:${track.title.trim().toLowerCase()}`;
    const raw = window.localStorage.getItem(key);
    if (!raw) return undefined;
    const parsed = JSON.parse(raw) as {
      data?: { lines?: Array<{ startSec?: unknown; text?: unknown }> };
    };
    const lines = parsed?.data?.lines;
    if (!Array.isArray(lines) || lines.length === 0) return undefined;
    const cleaned = lines
      .map((l) => ({
        startSec: Math.max(0, Number(l?.startSec) || 0),
        text:
          typeof l?.text === 'string'
            ? l.text.split('\n')[0].replace(/\s+/g, ' ').trim().slice(0, 140)
            : '',
      }))
      .filter((l) => l.text.length > 0)
      .slice(0, 24);
    return cleaned.length > 0 ? cleaned : undefined;
  } catch {
    return undefined;
  }
}

function readCachedPlan(key: string): DanceChoreographyPlan | null {
  const mem = PLAN_MEMORY_CACHE.get(key);
  if (mem) return mem;
  try {
    const raw = window.sessionStorage.getItem(SESSION_CACHE_PREFIX + key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as DanceChoreographyPlan;
    if (parsed && Array.isArray(parsed.sections) && parsed.sections.length > 0) {
      PLAN_MEMORY_CACHE.set(key, parsed);
      return parsed;
    }
  } catch {
    // Ignore storage read errors
  }
  return null;
}

function writeCachedPlan(key: string, plan: DanceChoreographyPlan) {
  PLAN_MEMORY_CACHE.set(key, plan);
  try {
    window.sessionStorage.setItem(SESSION_CACHE_PREFIX + key, JSON.stringify(plan));
  } catch {
    // Ignore storage quota errors
  }
}

function findActiveSection(plan: DanceChoreographyPlan, timeSec: number): DanceSectionCue {
  const secs = plan.sections;
  for (let i = 0; i < secs.length; i++) {
    if (timeSec >= secs[i].startSec && timeSec < secs[i].endSec) {
      return secs[i];
    }
  }
  return secs[secs.length - 1];
}

function sampleEnergyCurve(plan: DanceChoreographyPlan, timeSec: number, fallbackEnergy: number): number {
  const curve = plan.energyCurve;
  if (!curve || curve.length === 0) return fallbackEnergy;
  const idxFloat = Math.max(0, timeSec / 0.25);
  const idx0 = Math.min(curve.length - 1, Math.floor(idxFloat));
  const idx1 = Math.min(curve.length - 1, idx0 + 1);
  const frac = idxFloat - idx0;
  const sampled = curve[idx0] + (curve[idx1] - curve[idx0]) * frac;
  return Math.max(0.2, Math.min(1, sampled * 0.72 + fallbackEnergy * 0.28));
}

export function DanceStageOverlay({
  isVisible,
  playback,
  dayWeight: _dayWeight,
}: DanceStageOverlayProps) {
  const stageMountRef = useRef<HTMLDivElement | null>(null);

  const [plan, setPlan] = useState<DanceChoreographyPlan | null>(null);
  const [aiStatus, setAiStatus] = useState<'idle' | 'loading' | 'ready' | 'error'>('idle');
  const [aiErrorMsg, setAiErrorMsg] = useState<string | null>(null);

  // Latest reactive refs for zero-restart 60fps loop
  const playbackRef = useRef(playback);
  playbackRef.current = playback;
  const planRef = useRef(plan);
  planRef.current = plan;

  // High-precision playback clock interpolation
  const clockRef = useRef<{ baseAudioSec: number; basePerfMs: number; wasPlaying: boolean }>({
    baseAudioSec: playback.currentTimeSec,
    basePerfMs: typeof performance !== 'undefined' ? performance.now() : 0,
    wasPlaying: playback.isPlaying,
  });

  useEffect(() => {
    const nowMs = performance.now();
    const c = clockRef.current;
    const est = c.wasPlaying ? c.baseAudioSec + (nowMs - c.basePerfMs) / 1000 : c.baseAudioSec;
    if (
      playback.isPlaying !== c.wasPlaying ||
      Math.abs(playback.currentTimeSec - est) > 0.28
    ) {
      c.baseAudioSec = playback.currentTimeSec;
      c.basePerfMs = nowMs;
      c.wasPlaying = playback.isPlaying;
    }
  }, [playback.currentTimeSec, playback.isPlaying, playback.track?.id]);

  // Fetch Gemini AI choreography whenever the track changes & Dance Mode is visible
  useEffect(() => {
    if (!isVisible) return;
    const track = playback.track;
    if (!track) {
      setPlan(null);
      setAiStatus('idle');
      setAiErrorMsg(null);
      return;
    }

    const cacheKey = makeTrackCacheKey(track);
    const cached = readCachedPlan(cacheKey);
    if (cached) {
      setPlan(cached);
      setAiStatus('ready');
      setAiErrorMsg(null);
      return;
    }

    const controller = new AbortController();
    setPlan(null);
    setAiStatus('loading');
    setAiErrorMsg(null);

    const cachedLyrics = readCachedLyricsForTrack(track);

    fetch('/api/dance/choreograph', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        title: track.title,
        subtitle: track.isLocal ? '' : track.subtitle,
        src: track.src,
        durationSec: playback.durationSec > 10 ? playback.durationSec : track.durationSec,
        melodyPreset: track.melodyPreset,
        lyricsLines: cachedLyrics,
      }),
    })
      .then(async (res) => {
        const data = (await res.json().catch(() => ({}))) as DanceChoreographyPlan & { error?: string };
        if (!res.ok || !Array.isArray(data.sections) || data.sections.length === 0) {
          throw new Error(data.error || 'AI ডান্স কোরিওগ্রাফি তৈরি করতে পারেনি।');
        }
        writeCachedPlan(cacheKey, data);
        setPlan(data);
        setAiStatus('ready');
        setAiErrorMsg(null);
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        setAiStatus('error');
        setAiErrorMsg(
          err instanceof Error ? err.message : 'AI ডান্স কোরিওগ্রাফি লোড করা যায়নি।'
        );
      });

    return () => controller.abort();
  }, [
    isVisible,
    playback.track?.id,
    playback.track?.src,
    playback.track?.title,
    playback.track?.subtitle,
    playback.track?.melodyPreset,
    playback.durationSec,
  ]);

  // 3D WebGL Animation Loop (Three.js Pixar/Disney Animated Movie Couple)
  useEffect(() => {
    if (!isVisible) return;
    const mountEl = stageMountRef.current;
    if (!mountEl) return;

    const stage3d = createDanceStage3D(mountEl);
    const isSoftGl = stage3d.isSoftwareWebGL();
    const glCtx = isSoftGl ? stage3d.getGLContext() : null;

    let disposed = false;
    let rafId = 0;
    let softTimerId = 0;
    let lastPerfMs = performance.now();
    let lastRenderMs = 0;
    const isMobileDevice =
      window.innerWidth < 768 ||
      Boolean(window.matchMedia?.('(pointer: coarse)').matches);

    const camStateRef: { current: DanceCamera3DState } = {
      current: createInitialCamera3DState(),
    };

    // Smooth cross-fade state whenever switching moves or transitioning idle <-> dance
    const boyTransition = {
      moveKey: 'idle',
      fromPose: evaluateIdlePose('boy', 0),
      elapsed: 1,
      duration: 0.34,
      lastPose: evaluateIdlePose('boy', 0),
    };
    const girlTransition = {
      moveKey: 'idle',
      fromPose: evaluateIdlePose('girl', 0),
      elapsed: 1,
      duration: 0.34,
      lastPose: evaluateIdlePose('girl', 0),
    };

    const handleResize = () => {
      const rect = mountEl.getBoundingClientRect();
      const w = rect.width > 0 ? rect.width : window.innerWidth;
      const h = rect.height > 0 ? rect.height : window.innerHeight;
      stage3d.resize(w, h);
    };

    handleResize();
    window.addEventListener('resize', handleResize);

    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(handleResize);
      resizeObserver.observe(mountEl);
    }

    const afterSoftDraw = (nextTick: () => void) => {
      if (disposed) return;
      if (!glCtx) {
        softTimerId = window.setTimeout(nextTick, 80);
        return;
      }
      const sync = glCtx.fenceSync(glCtx.SYNC_GPU_COMMANDS_COMPLETE, 0);
      if (!sync) {
        softTimerId = window.setTimeout(nextTick, 80);
        return;
      }
      const poll = () => {
        if (disposed) {
          glCtx.deleteSync(sync);
          return;
        }
        const status = glCtx.getSyncParameter(sync, glCtx.SYNC_STATUS);
        if (status === glCtx.SIGNALED || status === glCtx.WAIT_FAILED) {
          glCtx.deleteSync(sync);
          softTimerId = window.setTimeout(nextTick, 36);
        } else {
          softTimerId = window.setTimeout(poll, 24);
        }
      };
      softTimerId = window.setTimeout(poll, 24);
    };

    const scheduleNext = () => {
      if (disposed || document.hidden) return;
      if (isSoftGl) {
        afterSoftDraw(() => tick(performance.now()));
      } else {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const tick = (nowMs: number) => {
      if (disposed || document.hidden) {
        rafId = 0;
        return;
      }

      const pb = playbackRef.current;
      const activePlan = planRef.current;
      const isActivelyDancing = pb.isPlaying && Boolean(activePlan);
      const minFrameMs = !isActivelyDancing ? 48 : isMobileDevice && !isSoftGl ? 23 : 0;

      if (minFrameMs > 0 && lastRenderMs > 0 && nowMs - lastRenderMs < minFrameMs) {
        scheduleNext();
        return;
      }
      lastRenderMs = nowMs;

      const dt = Math.min(0.06, Math.max(0.001, (nowMs - lastPerfMs) / 1000));
      lastPerfMs = nowMs;
      const tSec = nowMs / 1000;

      const clk = clockRef.current;
      const songTimeSec = pb.isPlaying
        ? Math.max(0, clk.baseAudioSec + (nowMs - clk.basePerfMs) / 1000)
        : pb.currentTimeSec;

      let activeStyle = activePlan?.primaryStyle ?? 'indian';
      let activeEmotion: DanceEmotion = activePlan?.storyMood ?? 'romantic';
      let activeStoryAction: DanceStoryAction | undefined;
      let beatFloat = 0;
      let liveEnergy = 0.25;
      let duetMode: DanceSectionCue['duetMode'] = 'sync';
      let cameraMode: DanceSectionCue['cameraMode'] = 'wide_two_shot';

      let targetBoyPose: DancerSkeletonPose;
      let targetGirlPose: DancerSkeletonPose;
      let boyMoveKey = 'idle';
      let girlMoveKey = 'idle';

      if (isActivelyDancing && activePlan) {
        const sec = findActiveSection(activePlan, songTimeSec);
        activeStyle = sec.style;
        activeEmotion = sec.emotion ?? activePlan.storyMood ?? 'romantic';
        activeStoryAction = sec.storyAction;
        duetMode = sec.duetMode;
        cameraMode = sec.cameraMode;
        liveEnergy = sampleEnergyCurve(activePlan, songTimeSec, sec.energy);

        beatFloat = Math.max(
          0,
          (songTimeSec - activePlan.beatOffsetSec) * (activePlan.bpm / 60) * sec.tempoMultiplier
        );

        // Synchronized 8-beat Just Dance duet phrases: both partners stay locked in the same footwork family
        const altPhrase = Math.floor(beatFloat / 8) % 2 === 1;
        const bIdx = altPhrase ? sec.altBoyMoveIndex : sec.boyMoveIndex;
        const gIdxRaw = altPhrase ? sec.altGirlMoveIndex : sec.girlMoveIndex;
        const boyFootBase = Math.floor(bIdx / 8) * 8;
        const gIdx =
          sec.duetMode === 'call_response'
            ? gIdxRaw
            : (boyFootBase + (gIdxRaw % 8)) % 96;

        const boyMove: DanceMoveDef = getDanceMove(sec.style, bIdx);
        const girlMove: DanceMoveDef = getDanceMove(sec.style, gIdx);

        boyMoveKey = boyMove.id;
        girlMoveKey = girlMove.id;

        const useMirroredDuet =
          sec.duetMode === 'mirror' ||
          sec.duetMode === 'partner_orbit' ||
          activeStoryAction === 'hand_hold_sway' ||
          activeStoryAction === 'romantic_gaze' ||
          activeStoryAction === 'sad_longing' ||
          activeStoryAction === 'heart_confession';
        const mirrorSign = useMirroredDuet && sec.duetMode !== 'sync' ? -1 : 1;
        let boyBeat = beatFloat;
        let girlBeat = beatFloat;
        let boyEng = liveEnergy;
        let girlEng = liveEnergy;

        if (sec.duetMode === 'call_response') {
          const isBoyLead = Math.floor(beatFloat / 4) % 2 === 0;
          boyEng = isBoyLead ? liveEnergy : liveEnergy * 0.84;
          girlEng = isBoyLead ? liveEnergy * 0.84 : liveEnergy;
        } else if (sec.duetMode === 'boy_lead') {
          girlBeat = Math.max(0, beatFloat - 0.10);
        } else if (sec.duetMode === 'girl_lead') {
          boyBeat = Math.max(0, beatFloat - 0.10);
        }

        targetBoyPose = evaluateDanceMovePose(boyMove, 'boy', boyBeat, boyEng, 1, activeEmotion);
        targetGirlPose = evaluateDanceMovePose(
          girlMove,
          'girl',
          girlBeat,
          girlEng,
          mirrorSign,
          activeEmotion
        );
      } else {
        // Music stopped / paused -> stand naturally together with calm idle breathing
        targetBoyPose = evaluateIdlePose('boy', tSec);
        targetGirlPose = evaluateIdlePose('girl', tSec);
      }

      // Trigger smooth blend snapshot on move/state transition
      if (boyMoveKey !== boyTransition.moveKey) {
        boyTransition.moveKey = boyMoveKey;
        boyTransition.fromPose = boyTransition.lastPose;
        boyTransition.elapsed = 0;
      }
      if (girlMoveKey !== girlTransition.moveKey) {
        girlTransition.moveKey = girlMoveKey;
        girlTransition.fromPose = girlTransition.lastPose;
        girlTransition.elapsed = 0;
      }

      boyTransition.elapsed = Math.min(boyTransition.duration, boyTransition.elapsed + dt);
      girlTransition.elapsed = Math.min(girlTransition.duration, girlTransition.elapsed + dt);

      const finalBoyPose =
        boyTransition.elapsed < boyTransition.duration
          ? blendSkeletonPoses(
              boyTransition.fromPose,
              targetBoyPose,
              boyTransition.elapsed / boyTransition.duration
            )
          : targetBoyPose;
      const finalGirlPose =
        girlTransition.elapsed < girlTransition.duration
          ? blendSkeletonPoses(
              girlTransition.fromPose,
              targetGirlPose,
              girlTransition.elapsed / girlTransition.duration
            )
          : targetGirlPose;

      boyTransition.lastPose = finalBoyPose;
      girlTransition.lastPose = finalGirlPose;

      // Partner stage positioning, interactive couple choreography & collision clearance
      const placement = computeDuetPartnerPlacement(
        duetMode,
        isActivelyDancing,
        beatFloat,
        tSec,
        activeStoryAction
      );
      const couple = applyCoupleChoreographyAndClearance({
        boyPose: finalBoyPose,
        girlPose: finalGirlPose,
        boyOffset: placement.boyOffset,
        girlOffset: placement.girlOffset,
        boyYawBias: placement.boyYawBias,
        girlYawBias: placement.girlYawBias,
        duetMode,
        style: activeStyle,
        emotion: activeEmotion,
        storyAction: activeStoryAction,
        isPlaying: isActivelyDancing,
        beatFloat,
        tSec,
      });

      // Calm tripod 3D camera
      const targetCam = computeCamera3DTarget(
        cameraMode,
        isActivelyDancing,
        beatFloat,
        liveEnergy,
        tSec
      );
      camStateRef.current = stepCamera3DState(camStateRef.current, targetCam, dt);
      const cam = camStateRef.current;

      stage3d.updateAndRender({
        boyPose: couple.boyPose,
        girlPose: couple.girlPose,
        boyOffset: couple.boyOffset,
        girlOffset: couple.girlOffset,
        camState: cam,
        style: activeStyle,
        isPlaying: isActivelyDancing,
        liveEnergy,
        tSec,
        dt,
      });

      scheduleNext();
    };

    const handleVisibilityChange = () => {
      if (!document.hidden && !disposed && rafId === 0) {
        lastPerfMs = performance.now();
        lastRenderMs = 0;
        scheduleNext();
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    if (!document.hidden) {
      if (isSoftGl) {
        tick(performance.now());
      } else {
        rafId = window.requestAnimationFrame(tick);
      }
    }

    return () => {
      disposed = true;
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(softTimerId);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('resize', handleResize);
      resizeObserver?.disconnect();
      stage3d.dispose();
    };
  }, [isVisible]);

  if (!isVisible) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[25] overflow-hidden"
    >
      <div ref={stageMountRef} className="h-full w-full" />

      {playback.isPlaying && aiStatus === 'loading' && (
        <div className="fixed bottom-[86px] left-1/2 -translate-x-1/2 text-center text-[11px] font-medium text-amber-100/85 drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)] sm:bottom-[98px] sm:text-xs">
          গানের তালে ডান্স কোরিওগ্রাফি সাজানো হচ্ছে…
        </div>
      )}

      {playback.isPlaying && aiStatus === 'error' && aiErrorMsg && (
        <div className="fixed bottom-[86px] left-1/2 max-w-[90vw] -translate-x-1/2 text-center text-[11px] font-medium text-rose-200/90 drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)] sm:bottom-[98px] sm:text-xs">
          {aiErrorMsg}
        </div>
      )}
    </div>
  );
}
