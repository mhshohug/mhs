import { useEffect, useRef, useState } from 'react';
import { AudioPlaybackSync } from './AudioPlayer';
import {
  applyCoupleChoreographyAndClearance,
  blendSkeletonPoses,
  DanceChoreographyPlan,
  DanceEmotion,
  DancerSkeletonPose,
  DanceSectionCue,
  DanceStoryAction,
  evaluateDanceMovePose,
  evaluateIdlePose,
  resolvePhraseChoreography,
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
const SESSION_CACHE_PREFIX = 'vtr_dance_plan_v7_';

type TimedLyricLine = { startSec: number; text: string };

function makeTrackCacheKey(track: NonNullable<AudioPlaybackSync['track']>): string {
  return `${track.id}|${track.src || ''}|${track.melodyPreset || ''}|${Math.round(track.durationSec || 0)}`;
}

function readCachedLyricsForTrack(
  track: NonNullable<AudioPlaybackSync['track']>
): TimedLyricLine[] | undefined {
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
      .slice(0, 36);
    return cleaned.length > 0 ? cleaned : undefined;
  } catch {
    return undefined;
  }
}

function findActiveLyricText(lines: TimedLyricLine[], timeSec: number): string | undefined {
  if (lines.length === 0) return undefined;
  let active: string | undefined;
  for (let i = 0; i < lines.length; i++) {
    if (lines[i].startSec <= timeSec + 0.35) {
      active = lines[i].text;
    } else {
      break;
    }
  }
  return active;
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
  const liveLyricsRef = useRef<TimedLyricLine[]>([]);

  // High-precision playback clock interpolation & continuous beat accumulator (prevents tempoMultiplier jumps!)
  const clockRef = useRef<{
    baseAudioSec: number;
    basePerfMs: number;
    wasPlaying: boolean;
    continuousBeat: number;
    lastTrackId: string | undefined;
  }>({
    baseAudioSec: playback.currentTimeSec,
    basePerfMs: typeof performance !== 'undefined' ? performance.now() : 0,
    wasPlaying: playback.isPlaying,
    continuousBeat: 0,
    lastTrackId: playback.track?.id,
  });

  useEffect(() => {
    const nowMs = performance.now();
    const c = clockRef.current;
    const est = c.wasPlaying ? c.baseAudioSec + (nowMs - c.basePerfMs) / 1000 : c.baseAudioSec;
    const trackChanged = playback.track?.id !== c.lastTrackId;
    const jumped = Math.abs(playback.currentTimeSec - est) > 0.35;
    if (trackChanged || jumped) {
      const bpm = planRef.current?.bpm ?? 108;
      const offset = planRef.current?.beatOffsetSec ?? 0;
      c.continuousBeat = Math.max(0, (playback.currentTimeSec - offset) * (bpm / 60));
      c.lastTrackId = playback.track?.id;
    }
    if (playback.isPlaying !== c.wasPlaying || jumped || trackChanged) {
      c.baseAudioSec = playback.currentTimeSec;
      c.basePerfMs = nowMs;
      c.wasPlaying = playback.isPlaying;
    }
  }, [playback.currentTimeSec, playback.isPlaying, playback.track?.id]);

  // Fetch Gemini AI choreography whenever the track changes & Dance Mode is visible;
  // also re-sync gracefully if timed lyrics arrive shortly after playback starts!
  useEffect(() => {
    if (!isVisible) return;
    const track = playback.track;
    if (!track) {
      liveLyricsRef.current = [];
      setPlan(null);
      setAiStatus('idle');
      setAiErrorMsg(null);
      return;
    }

    const cacheKey = makeTrackCacheKey(track);
    const initialLyrics = readCachedLyricsForTrack(track) ?? [];
    liveLyricsRef.current = initialLyrics;

    let activeController: AbortController | null = null;
    let pollTimerId = 0;

    const requestPlan = (lyricsLines: TimedLyricLine[], forceRefresh: boolean) => {
      activeController?.abort();
      const controller = new AbortController();
      activeController = controller;

      if (!forceRefresh) {
        setPlan(null);
        setAiStatus('loading');
        setAiErrorMsg(null);
      }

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
          lyricsLines: lyricsLines.length > 0 ? lyricsLines : undefined,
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
          if (!forceRefresh) {
            setAiStatus('error');
            setAiErrorMsg(
              err instanceof Error ? err.message : 'AI ডান্স কোরিওগ্রাফি লোড করা যায়নি।'
            );
          }
        });
    };

    const cached = readCachedPlan(cacheKey);
    if (cached) {
      setPlan(cached);
      setAiStatus('ready');
      setAiErrorMsg(null);
    } else {
      requestPlan(initialLyrics, false);
    }

    // If SkySongLyrics writes lyrics to localStorage a moment after playback starts, pick them up live
    if (initialLyrics.length === 0) {
      let attempts = 0;
      const pollLyrics = () => {
        attempts += 1;
        const found = readCachedLyricsForTrack(track);
        if (found && found.length > 0) {
          liveLyricsRef.current = found;
          // Upgrade choreography with full lyrics context if cached plan lacked lyrics summary
          if (!planRef.current?.lyricsSummary) {
            requestPlan(found, Boolean(planRef.current));
          }
          return;
        }
        if (attempts < 12) {
          pollTimerId = window.setTimeout(pollLyrics, 1500);
        }
      };
      pollTimerId = window.setTimeout(pollLyrics, 1500);
    }

    return () => {
      window.clearTimeout(pollTimerId);
      activeController?.abort();
    };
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
      duration: 0.48,
      lastPose: evaluateIdlePose('boy', 0),
    };
    const girlTransition = {
      moveKey: 'idle',
      fromPose: evaluateIdlePose('girl', 0),
      elapsed: 1,
      duration: 0.48,
      lastPose: evaluateIdlePose('girl', 0),
    };

    // Exponentially damped stage placement & final pose state (prevents sudden side-to-side teleports!)
    const initialPlace = computeDuetPartnerPlacement('sync', false, 0, 0);
    const dampedPlace = {
      boyOffset: { ...initialPlace.boyOffset },
      girlOffset: { ...initialPlace.girlOffset },
      boyYawBias: initialPlace.boyYawBias,
      girlYawBias: initialPlace.girlYawBias,
    };
    let smoothBoyFinal = evaluateIdlePose('boy', 0);
    let smoothGirlFinal = evaluateIdlePose('girl', 0);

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
        // Advance beatFloat incrementally so section tempoMultiplier changes NEVER cause teleportation!
        const sec = findActiveSection(activePlan, songTimeSec);
        activeStyle = sec.style;
        activeStoryAction = sec.storyAction;
        duetMode = sec.duetMode;
        cameraMode = sec.cameraMode;

        const baseLiveEnergy = sampleEnergyCurve(activePlan, songTimeSec, sec.energy);
        const prevEnergy = sampleEnergyCurve(activePlan, Math.max(0, songTimeSec - 0.75), sec.energy);
        const energyDelta = Math.max(-0.14, Math.min(0.18, baseLiveEnergy - prevEnergy));
        liveEnergy = Math.max(0.20, Math.min(1, baseLiveEnergy + energyDelta * 0.45));

        clk.continuousBeat = Math.max(
          0,
          clk.continuousBeat + dt * (activePlan.bpm / 60) * sec.tempoMultiplier
        );
        beatFloat = clk.continuousBeat;

        // Synchronize live active lyric line + sound energy + multi-culture phrase rotation
        const activeLyricText =
          findActiveLyricText(liveLyricsRef.current, songTimeSec) || sec.lyricCue;

        const resolved = resolvePhraseChoreography({
          section: sec,
          beatFloat,
          liveEnergy,
          activeLyricText,
        });
        activeEmotion = resolved.emotion;

        const { boyMove, girlMove, culturalRegion, mirrorSign } = resolved;
        boyMoveKey = `${boyMove.id}_${culturalRegion}_${activeEmotion}`;
        girlMoveKey = `${girlMove.id}_${culturalRegion}_${activeEmotion}`;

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

        targetBoyPose = evaluateDanceMovePose(
          boyMove,
          'boy',
          boyBeat,
          boyEng,
          1,
          activeEmotion,
          culturalRegion
        );
        targetGirlPose = evaluateDanceMovePose(
          girlMove,
          'girl',
          girlBeat,
          girlEng,
          mirrorSign,
          activeEmotion,
          culturalRegion
        );
      } else {
        targetBoyPose = evaluateIdlePose('boy', tSec);
        targetGirlPose = evaluateIdlePose('girl', tSec);
      }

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

      // Smoothly damp stage placement so mode switches glide seamlessly across the floor!
      const rawPlacement = computeDuetPartnerPlacement(
        duetMode,
        isActivelyDancing,
        beatFloat,
        tSec,
        activeStoryAction
      );
      const placeAlpha = 1 - Math.exp(-dt * 4.2);
      dampedPlace.boyOffset.x += (rawPlacement.boyOffset.x - dampedPlace.boyOffset.x) * placeAlpha;
      dampedPlace.boyOffset.y += (rawPlacement.boyOffset.y - dampedPlace.boyOffset.y) * placeAlpha;
      dampedPlace.boyOffset.z += (rawPlacement.boyOffset.z - dampedPlace.boyOffset.z) * placeAlpha;
      dampedPlace.girlOffset.x += (rawPlacement.girlOffset.x - dampedPlace.girlOffset.x) * placeAlpha;
      dampedPlace.girlOffset.y += (rawPlacement.girlOffset.y - dampedPlace.girlOffset.y) * placeAlpha;
      dampedPlace.girlOffset.z += (rawPlacement.girlOffset.z - dampedPlace.girlOffset.z) * placeAlpha;
      const dBoyYaw = Math.atan2(
        Math.sin(rawPlacement.boyYawBias - dampedPlace.boyYawBias),
        Math.cos(rawPlacement.boyYawBias - dampedPlace.boyYawBias)
      );
      const dGirlYaw = Math.atan2(
        Math.sin(rawPlacement.girlYawBias - dampedPlace.girlYawBias),
        Math.cos(rawPlacement.girlYawBias - dampedPlace.girlYawBias)
      );
      dampedPlace.boyYawBias += dBoyYaw * placeAlpha;
      dampedPlace.girlYawBias += dGirlYaw * placeAlpha;

      const couple = applyCoupleChoreographyAndClearance({
        boyPose: finalBoyPose,
        girlPose: finalGirlPose,
        boyOffset: dampedPlace.boyOffset,
        girlOffset: dampedPlace.girlOffset,
        boyYawBias: dampedPlace.boyYawBias,
        girlYawBias: dampedPlace.girlYawBias,
        duetMode,
        style: activeStyle,
        emotion: activeEmotion,
        storyAction: activeStoryAction,
        isPlaying: isActivelyDancing,
        beatFloat,
        tSec,
      });

      // Second-stage exponential output smoothing eliminates any residual 1-frame IK/snap twitches
      const poseAlpha = 1 - Math.exp(-dt * 16);
      smoothBoyFinal = blendSkeletonPoses(smoothBoyFinal, couple.boyPose, poseAlpha);
      smoothGirlFinal = blendSkeletonPoses(smoothGirlFinal, couple.girlPose, poseAlpha);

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
        boyPose: smoothBoyFinal,
        girlPose: smoothGirlFinal,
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
