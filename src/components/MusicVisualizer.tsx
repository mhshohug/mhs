import { RefObject, useEffect, useRef } from 'react';
import type { AudioPlaybackSync } from './AudioPlayer';

export interface VisualizerPreset {
  id: string;
  name: string;
  accent: string;
  secondary: string;
}

export const VISUALIZER_PRESETS: VisualizerPreset[] = [
  { id: 'jarvis-core', name: 'জার্ভিস এআই কোর', accent: '#38bdf8', secondary: '#22d3ee' },
  { id: 'arc-reactor', name: 'কোয়ান্টাম রিয়্যাক্টর', accent: '#67e8f9', secondary: '#3b82f6' },
  { id: 'cyber-grid', name: 'হলো মেট্রিক্স 3D', accent: '#22d3ee', secondary: '#e879f9' },
  { id: 'gargantua', name: 'ব্ল্যাক হোল ডিস্ক', accent: '#fb923c', secondary: '#fde68a' },
  { id: 'hyper-prism', name: 'টেসার‍্যাক্ট 4D', accent: '#a78bfa', secondary: '#38bdf8' },
  { id: 'plasma-horizon', name: 'হলো টেরেইন 3D', accent: '#38bdf8', secondary: '#c084fc' },
  { id: 'warp-drive', name: 'হাইপারস্পেস জাম্প', accent: '#bae6fd', secondary: '#6366f1' },
  { id: 'orbital-hud', name: 'স্টারশিপ HUD', accent: '#2dd4bf', secondary: '#38bdf8' },
  { id: 'neural-web', name: 'নিউরাল ব্রেইন এআই', accent: '#38bdf8', secondary: '#f472b6' },
  { id: 'sonic-vortex', name: 'ওয়ার্মহোল পোর্টাল', accent: '#c084fc', secondary: '#22d3ee' },
  { id: 'void-portal', name: 'মাল্টিভার্স রিফ্ট', accent: '#fb923c', secondary: '#facc15' },
  { id: 'solar-corona', name: 'ডাইসন স্ফিয়ার', accent: '#fbbf24', secondary: '#ef4444' },
  { id: 'chrono-gyro', name: 'ক্রোনো অ্যাস্ট্রোলেব', accent: '#67e8f9', secondary: '#fbbf24' },
  { id: 'holo-eq', name: 'সাইবার ব্লেড ইকু', accent: '#38bdf8', secondary: '#34d399' },
  { id: 'mirror-reactor', name: 'ফিউশন বিম', accent: '#f472b6', secondary: '#38bdf8' },
  { id: 'aether-aurora', name: 'অ্যালিয়েন অরোরা', accent: '#34d399', secondary: '#818cf8' },
  { id: 'laser-matrix', name: 'হলো লেজার অ্যারে', accent: '#22d3ee', secondary: '#fb7185' },
  { id: 'photon-dna', name: 'ফোটন ডিএনএ', accent: '#38bdf8', secondary: '#e879f9' },
  { id: 'cyber-hex', name: 'হেক্স ফোর্স-শিল্ড', accent: '#22d3ee', secondary: '#3b82f6' },
  { id: 'subspace-sonar', name: 'সাবস্পেস সোনার', accent: '#4ade80', secondary: '#22d3ee' },
  { id: 'mecha-visor', name: 'মেকা ভাইসর HUD', accent: '#38bdf8', secondary: '#fbbf24' },
  { id: 'supernova', name: 'সুপারনোভা পালসার', accent: '#fde047', secondary: '#fb7185' },
  { id: 'ion-thruster', name: 'প্লাজমা থ্রাস্টার', accent: '#60a5fa', secondary: '#22d3ee' },
  { id: 'orion-ring', name: 'ওরিয়ন অরবিট 3D', accent: '#fcd34d', secondary: '#38bdf8' },
  { id: 'outrun-3d', name: 'নিয়ন সাইবারসিটি', accent: '#fb7185', secondary: '#fbbf24' },
  { id: 'cryo-nebula', name: 'ক্রায়ো নেবুলা', accent: '#a855f7', secondary: '#22d3ee' },
  { id: 'magnetic-flux', name: 'কোয়ান্টাম ডাইপোল', accent: '#60a5fa', secondary: '#c084fc' },
  { id: 'spectral-blade', name: 'ট্যাকিয়ন রিবন', accent: '#22d3ee', secondary: '#f472b6' },
  { id: 'cyber-rain', name: 'হলো ডেটা ম্যাট্রিক্স', accent: '#4ade80', secondary: '#22d3ee' },
  { id: 'quantum-fountain', name: 'অ্যান্টিগ্র্যাভিটি অর্ব', accent: '#38bdf8', secondary: '#f472b6' },
  { id: 'neon-pillars', name: 'হলো মনোলিথ 3D', accent: '#22d3ee', secondary: '#818cf8' },
  { id: 'holo-mandala', name: 'সাই-টেক মণ্ডল', accent: '#e879f9', secondary: '#67e8f9' },
  { id: 'triple-helix', name: 'ট্রাই-প্লাজমা স্ট্রিম', accent: '#34d399', secondary: '#f472b6' },
  { id: 'target-lock', name: 'রেলগান টার্গেট HUD', accent: '#fb7185', secondary: '#38bdf8' },
  { id: 'prism-wave', name: 'ক্রোম্যাটিক স্পেকট্রাম', accent: '#22d3ee', secondary: '#f472b6' },
  { id: 'omega-field', name: 'ওমেগা কন্টেইনমেন্ট', accent: '#38bdf8', secondary: '#a78bfa' },
];

interface MusicVisualizerProps {
  presetId: string | null;
  playback: AudioPlaybackSync;
  audioElRef: RefObject<HTMLAudioElement | null>;
  suspended?: boolean;
}

interface AudioTapEntry {
  ctx: AudioContext;
  analyser: AnalyserNode;
  source: MediaElementAudioSourceNode;
}

// Singleton WeakMap guarantees createMediaElementSource is called at most once per <audio> element
const audioElementTapMap = new WeakMap<HTMLAudioElement, AudioTapEntry>();

function ensureMediaElementAnalyser(audioEl: HTMLAudioElement | null): AudioTapEntry | null {
  if (!audioEl || typeof window === 'undefined') return null;

  const existing = audioElementTapMap.get(audioEl);
  if (existing) {
    if (existing.ctx.state === 'suspended') {
      void existing.ctx.resume().catch(() => {});
    }
    return existing;
  }

  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    const ctx = new AudioCtx();
    if (ctx.state === 'suspended') {
      void ctx.resume().catch(() => {});
    }

    const analyser = ctx.createAnalyser();
    analyser.fftSize = 1024; // 512 bins (~43Hz resolution for crisp sub-bass isolation)
    analyser.smoothingTimeConstant = 0.58;
    analyser.minDecibels = -82;
    analyser.maxDecibels = -14;

    const source = ctx.createMediaElementSource(audioEl);
    source.connect(analyser);
    analyser.connect(ctx.destination);

    const entry: AudioTapEntry = { ctx, analyser, source };
    audioElementTapMap.set(audioEl, entry);
    return entry;
  } catch {
    return null;
  }
}

export function unlockVisualizerAudio(audioEl: HTMLAudioElement | null): void {
  const tap = ensureMediaElementAnalyser(audioEl);
  if (tap && tap.ctx.state === 'suspended') {
    void tap.ctx.resume().catch(() => {});
  }
}

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  const num = parseInt(clean.length === 3 ? clean.replace(/(.)/g, '$1$1') : clean, 16);
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  return `rgba(${r},${g},${b},${alpha})`;
}

function createGlowSprite(hex: string, size = 64): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const gctx = c.getContext('2d');
  if (!gctx) return null;
  const half = size / 2;
  const grad = gctx.createRadialGradient(half, half, 0, half, half, half);
  grad.addColorStop(0, 'rgba(255,255,255,1)');
  grad.addColorStop(0.16, hexToRgba(hex, 0.92));
  grad.addColorStop(0.42, hexToRgba(hex, 0.34));
  grad.addColorStop(1, hexToRgba(hex, 0));
  gctx.fillStyle = grad;
  gctx.fillRect(0, 0, size, size);
  return c;
}

function strokeHolo(
  ctx: CanvasRenderingContext2D,
  buildPath: () => void,
  color: string,
  width = 2,
  alpha = 0.85,
  withWhiteCore = true
) {
  if (alpha <= 0.015) return;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  ctx.beginPath();
  buildPath();
  ctx.strokeStyle = hexToRgba(color, alpha * 0.2);
  ctx.lineWidth = width * 4.4;
  ctx.stroke();

  ctx.beginPath();
  buildPath();
  ctx.strokeStyle = hexToRgba(color, alpha * 0.68);
  ctx.lineWidth = width * 1.65;
  ctx.stroke();

  if (withWhiteCore) {
    ctx.beginPath();
    buildPath();
    ctx.strokeStyle = `rgba(248, 250, 255, ${alpha * 0.92})`;
    ctx.lineWidth = Math.max(0.85, width * 0.5);
    ctx.stroke();
  }
}

function drawGlowOrb(
  ctx: CanvasRenderingContext2D,
  sprite: HTMLCanvasElement | null,
  x: number,
  y: number,
  radius: number,
  alpha = 0.9
) {
  if (!sprite || radius <= 0.5 || alpha <= 0.01) return;
  const prevAlpha = ctx.globalAlpha;
  ctx.globalAlpha = clamp01(alpha);
  ctx.drawImage(sprite, x - radius, y - radius, radius * 2, radius * 2);
  ctx.globalAlpha = prevAlpha;
}

function drawSegmentedHudRing(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  startAngle: number,
  segments: number,
  gapRatio: number,
  color: string,
  lineWidth: number,
  alpha: number
) {
  if (radius <= 2 || alpha <= 0.02) return;
  const step = (Math.PI * 2) / segments;
  const arcLen = step * (1 - gapRatio);
  for (let i = 0; i < segments; i++) {
    const a0 = startAngle + i * step;
    strokeHolo(
      ctx,
      () => {
        ctx.arc(cx, cy, radius, a0, a0 + arcLen);
      },
      color,
      lineWidth,
      alpha,
      lineWidth >= 1.4
    );
  }
}

export function MusicVisualizer({
  presetId,
  playback,
  audioElRef,
  suspended = false,
}: MusicVisualizerProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const playbackRef = useRef(playback);
  playbackRef.current = playback;

  // Ensure MediaElementAudioSource -> AnalyserNode is hooked & resumed on playback / user gesture
  useEffect(() => {
    if (!presetId || suspended || !playback.isPlaying || !playback.hasRealFiles) return;
    const audio = audioElRef.current;
    if (!audio) return;

    const tryHook = () => {
      ensureMediaElementAnalyser(audio);
    };

    tryHook();
    audio.addEventListener('play', tryHook);
    window.addEventListener('pointerdown', tryHook, { passive: true });
    return () => {
      audio.removeEventListener('play', tryHook);
      window.removeEventListener('pointerdown', tryHook);
    };
  }, [presetId, suspended, playback.isPlaying, playback.hasRealFiles, playback.track?.src, audioElRef]);

  useEffect(() => {
    if (!presetId || suspended || !playback.isPlaying) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const preset = VISUALIZER_PRESETS.find((p) => p.id === presetId) || VISUALIZER_PRESETS[0];
    const glowA = createGlowSprite(preset.accent, 64);
    const glowB = createGlowSprite(preset.secondary, 64);
    const glowWhite = createGlowSprite('#e0f2fe', 64);

    const BINS = 64;
    const bands = new Float32Array(BINS);
    const peaks = new Float32Array(BINS);
    const fftRaw = new Uint8Array(512);
    const shockwaves: Array<{ r: number; alpha: number }> = [];

    // Precomputed logarithmic FFT index table (spreads bass & low-mid richness cleanly across all 64 bands)
    const logRanges = Array.from({ length: BINS }, (_, i) => {
      const start = Math.max(1, Math.floor(Math.pow(i / BINS, 1.55) * 180));
      const end = Math.max(start + 1, Math.floor(Math.pow((i + 1) / BINS, 1.55) * 180));
      return [start, Math.min(340, end)] as const;
    });

    const nodes = Array.from({ length: 56 }, (_, i) => ({
      a: (i * 2.399963) % (Math.PI * 2),
      rNorm: 0.16 + ((i * 0.6180339) % 0.84),
      z: (i * 0.371) % 1,
      size: 4 + (i % 5) * 2.1,
    }));

    let width = 0;
    let height = 0;
    const updateSize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.4);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    updateSize();
    window.addEventListener('resize', updateSize);

    let rafId = 0;
    let lastDrawMs = 0;
    let bassAvg = 0.08;
    let kickImpulse = 0;
    let rot = 0;
    let scrollZ = 0;
    let phaseClock = 0;

    const renderFrame = (nowMs: number) => {
      rafId = window.requestAnimationFrame(renderFrame);
      if (typeof document !== 'undefined' && document.hidden) return;
      if (nowMs - lastDrawMs < 24) return; // ~40fps responsive beat snap while phone-cool
      lastDrawMs = nowMs;

      const pb = playbackRef.current;
      if (!pb.isPlaying) return;

      const audioEl = audioElRef.current;
      const tap = pb.hasRealFiles ? ensureMediaElementAnalyser(audioEl) : null;
      let hasLiveFft = false;
      let subBassRaw = 0;
      let punchBassRaw = 0;

      if (tap && tap.ctx.state === 'running') {
        tap.analyser.getByteFrequencyData(fftRaw);
        let energySum = 0;
        for (let k = 0; k < 160; k++) energySum += fftRaw[k];
        if (energySum > 4) {
          hasLiveFft = true;
        }
        // True sub-bass (bins 1..4 -> ~43-172 Hz) & punch bass (bins 5..11 -> ~215-470 Hz)
        subBassRaw = (fftRaw[1] + fftRaw[2] + fftRaw[3] + fftRaw[4]) / (4 * 255);
        let pSum = 0;
        for (let k = 5; k <= 11; k++) pSum += fftRaw[k];
        punchBassRaw = pSum / (7 * 255);
      }

      let bassSum = 0;
      let midSum = 0;
      let trebleSum = 0;

      if (hasLiveFft) {
        for (let i = 0; i < BINS; i++) {
          const [bStart, bEnd] = logRanges[i];
          let maxBin = 0;
          let avgBin = 0;
          for (let b = bStart; b < bEnd; b++) {
            const v = fftRaw[b];
            if (v > maxBin) maxBin = v;
            avgBin += v;
          }
          avgBin /= bEnd - bStart;
          const rawNorm = (maxBin * 0.65 + avgBin * 0.35) / 255;
          // Noise gate + punchy power curve so quiet frames stay calm and bass hits pop
          const gated = Math.max(0, rawNorm - 0.055) / 0.945;
          const shaped = clamp01(Math.pow(gated, 1.38) * 1.18);

          // Fast attack, controlled decay for razor-sharp beat sync
          if (shaped > bands[i]) {
            bands[i] = bands[i] * 0.25 + shaped * 0.75;
          } else {
            bands[i] = bands[i] * 0.76 + shaped * 0.24;
          }

          if (bands[i] > peaks[i]) peaks[i] = bands[i];
          else peaks[i] = Math.max(0, peaks[i] - 0.018);

          if (i < 16) bassSum += bands[i];
          else if (i < 40) midSum += bands[i];
          else trebleSum += bands[i];
        }
      } else if (!pb.hasRealFiles) {
        // Synth-note fallback ONLY when no real audio file exists
        const tSynth = pb.currentTimeSec || nowMs * 0.001;
        const tempo = pb.track?.melodyPreset === 'birthday_chime' ? 1.85 : 1.06;
        const beatPhase = (tSynth * tempo) % 1;
        const pulse = Math.exp(-beatPhase * 6.5);
        subBassRaw = pulse * 0.75;
        punchBassRaw = pulse * 0.6;
        for (let i = 0; i < BINS; i++) {
          const norm = i / BINS;
          const val = clamp01(pulse * (1 - norm * 0.65));
          bands[i] = bands[i] * 0.4 + val * 0.6;
          if (bands[i] > peaks[i]) peaks[i] = bands[i];
          else peaks[i] = Math.max(0, peaks[i] - 0.018);
          if (i < 16) bassSum += bands[i];
          else if (i < 40) midSum += bands[i];
          else trebleSum += bands[i];
        }
      } else {
        // Real file paused/silent or pre-unlock: settle smoothly to zero (NO fake idle motion!)
        for (let i = 0; i < BINS; i++) {
          bands[i] *= 0.75;
          peaks[i] = Math.max(0, peaks[i] - 0.02);
        }
      }

      const rawBass = hasLiveFft
        ? clamp01(Math.pow(Math.max(0, Math.max(subBassRaw, punchBassRaw * 0.88) - 0.06) / 0.94, 1.32) * 1.24)
        : bassSum / 16;
      const mid = midSum / 24;
      const treble = trebleSum / (BINS - 40);

      // Strict spectral-flux kick/beat detector
      const bassFlux = Math.max(0, rawBass - (bassAvg * 1.16 + 0.045));
      bassAvg = bassAvg * 0.88 + rawBass * 0.12;
      if (bassFlux > 0.015) {
        kickImpulse = Math.min(1, kickImpulse + bassFlux * 4.4);
        if (bassFlux > 0.045 && (shockwaves.length === 0 || shockwaves[shockwaves.length - 1].r > 0.18)) {
          if (shockwaves.length < 5) {
            shockwaves.push({ r: 0.05, alpha: clamp01(0.55 + bassFlux * 2.5) });
          }
        }
      } else {
        kickImpulse *= 0.78;
      }

      const bass = rawBass;
      // Motion ONLY drives from real bass & beat energy — zero restless spinning during silence!
      const motionDrive = clamp01(bass * 0.7 + kickImpulse * 0.85);
      rot += motionDrive * 0.048 + mid * 0.006;
      scrollZ += 0.002 + bass * 0.032 + kickImpulse * 0.05;
      phaseClock += 0.008 + motionDrive * 0.095 + mid * 0.028;
      const t = phaseClock;

      for (let s = shockwaves.length - 1; s >= 0; s--) {
        shockwaves[s].r += 0.016 + kickImpulse * 0.024;
        shockwaves[s].alpha *= 0.92;
        if (shockwaves[s].alpha < 0.03 || shockwaves[s].r > 1.25) {
          shockwaves.splice(s, 1);
        }
      }

      ctx.clearRect(0, 0, width, height);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      const cx = width * 0.5;
      const cy = height * 0.5;
      const dim = Math.min(width, height);
      const bottomY = height - 42;

      switch (presetId) {
        case 'jarvis-core': {
          const coreR = dim * (0.095 + bass * 0.08 + kickImpulse * 0.055);
          const cg = ctx.createRadialGradient(cx, cy, 0, cx, cy, coreR * 2.4);
          cg.addColorStop(0, `rgba(240,249,255,${0.32 + kickImpulse * 0.58})`);
          cg.addColorStop(0.28, hexToRgba(preset.accent, 0.25 + bass * 0.45));
          cg.addColorStop(0.65, hexToRgba(preset.secondary, 0.08 + bass * 0.16));
          cg.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = cg;
          ctx.beginPath();
          ctx.arc(cx, cy, coreR * 2.4, 0, Math.PI * 2);
          ctx.fill();

          const ringExp = bass * 18 + kickImpulse * 16;
          drawSegmentedHudRing(ctx, cx, cy, dim * 0.15 + ringExp * 0.5, rot * 0.9, 6, 0.28, preset.accent, 1.8, 0.48 + bass * 0.45);
          drawSegmentedHudRing(ctx, cx, cy, dim * 0.21 + ringExp * 0.7, -rot * 0.65, 12, 0.34, preset.secondary, 1.4, 0.42 + mid * 0.45);
          drawSegmentedHudRing(ctx, cx, cy, dim * 0.29 + ringExp, rot * 0.35, 3, 0.22, preset.accent, 2.1, 0.45 + kickImpulse * 0.5);

          // Bass-driven holographic radial spectrum blades
          const innerR = dim * 0.225 + ringExp * 0.5;
          for (let i = 0; i < BINS; i++) {
            const a = (i / BINS) * Math.PI * 2 + rot * 0.18;
            const len = 3 + bands[i] * dim * (0.18 + kickImpulse * 0.06);
            const x1 = cx + Math.cos(a) * innerR;
            const y1 = cy + Math.sin(a) * innerR;
            const x2 = cx + Math.cos(a) * (innerR + len);
            const y2 = cy + Math.sin(a) * (innerR + len);
            ctx.strokeStyle = hexToRgba(i % 2 === 0 ? preset.accent : preset.secondary, 0.28 + bands[i] * 0.7);
            ctx.lineWidth = i % 4 === 0 ? 2.8 : 1.5;
            ctx.beginPath();
            ctx.moveTo(x1, y1);
            ctx.lineTo(x2, y2);
            ctx.stroke();
            if (bands[i] > 0.48) {
              drawGlowOrb(ctx, glowWhite, x2, y2, 4 + bands[i] * 5.5, bands[i] * 0.85);
            }
          }

          // Outer precision vernier scale
          ctx.strokeStyle = hexToRgba(preset.accent, 0.24 + bass * 0.38);
          ctx.lineWidth = 1;
          for (let k = 0; k < 72; k++) {
            const a = (k / 72) * Math.PI * 2 - rot * 0.12;
            const r1 = dim * 0.34 + ringExp * 0.35;
            const r2 = r1 + (k % 6 === 0 ? 9 + kickImpulse * 6 : 4);
            ctx.beginPath();
            ctx.moveTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
            ctx.lineTo(cx + Math.cos(a) * r2, cy + Math.sin(a) * r2);
            ctx.stroke();
          }

          for (const sw of shockwaves) {
            strokeHolo(ctx, () => ctx.arc(cx, cy, sw.r * dim * 0.65, 0, Math.PI * 2), preset.secondary, 1.6, sw.alpha * 0.65, true);
          }
          break;
        }

        case 'arc-reactor': {
          const coreR = dim * (0.12 + bass * 0.06 + kickImpulse * 0.05);
          const cg = ctx.createRadialGradient(cx, cy, 0, cx, cy, coreR * 2.1);
          cg.addColorStop(0, `rgba(255,255,255,${0.45 + kickImpulse * 0.5})`);
          cg.addColorStop(0.28, hexToRgba(preset.accent, 0.3 + bass * 0.5));
          cg.addColorStop(0.68, hexToRgba(preset.secondary, 0.1 + bass * 0.2));
          cg.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = cg;
          ctx.beginPath();
          ctx.arc(cx, cy, coreR * 2.1, 0, Math.PI * 2);
          ctx.fill();

          const coils = 10;
          for (let c = 0; c < coils; c++) {
            const a0 = (c / coils) * Math.PI * 2 + rot * 0.3;
            const a1 = a0 + ((Math.PI * 2) / coils) * 0.68;
            const val = bands[(c * 6) % BINS];
            const rIn = dim * 0.12;
            const rOut = dim * (0.18 + val * 0.11 + kickImpulse * 0.03);
            ctx.beginPath();
            ctx.arc(cx, cy, rOut, a0, a1);
            ctx.arc(cx, cy, rIn, a1, a0, true);
            ctx.closePath();
            ctx.fillStyle = hexToRgba(preset.accent, 0.1 + val * 0.48);
            ctx.fill();
            strokeHolo(ctx, () => ctx.arc(cx, cy, rOut, a0, a1), preset.accent, 1.6, 0.32 + val * 0.65, val > 0.35);
          }

          drawSegmentedHudRing(ctx, cx, cy, dim * (0.075 + kickImpulse * 0.015), -rot * 1.1, 4, 0.22, '#ffffff', 2.0, 0.5 + kickImpulse * 0.45);
          drawSegmentedHudRing(ctx, cx, cy, dim * (0.29 + bass * 0.04), rot * 0.45, 20, 0.35, preset.secondary, 1.5, 0.35 + bass * 0.45);

          if (kickImpulse > 0.22) {
            for (let b = 0; b < 4; b++) {
              const ba = rot * 2.0 + (b * Math.PI) / 2;
              strokeHolo(
                ctx,
                () => {
                  const steps = 8;
                  for (let s = 0; s <= steps; s++) {
                    const rr = dim * (0.08 + (s / steps) * (0.2 + bass * 0.06));
                    const jit = s === 0 || s === steps ? 0 : Math.sin(s * 9.1 + t * 18 + b) * 0.14 * kickImpulse;
                    const px = cx + Math.cos(ba + jit) * rr;
                    const py = cy + Math.sin(ba + jit) * rr;
                    if (s === 0) ctx.moveTo(px, py);
                    else ctx.lineTo(px, py);
                  }
                },
                preset.accent,
                1.4,
                kickImpulse * 0.9,
                true
              );
            }
          }
          break;
        }

        case 'cyber-grid':
        case 'outrun-3d': {
          const horizonY = height * 0.52;
          const floorH = height - horizonY;

          const hGlow = ctx.createLinearGradient(0, horizonY - 80, 0, horizonY + 80);
          hGlow.addColorStop(0, 'rgba(0,0,0,0)');
          hGlow.addColorStop(0.5, hexToRgba(preset.secondary, 0.14 + bass * 0.38 + kickImpulse * 0.2));
          hGlow.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = hGlow;
          ctx.fillRect(0, horizonY - 80, width, 160);

          if (presetId === 'outrun-3d') {
            const sunR = dim * (0.145 + bass * 0.045 + kickImpulse * 0.035);
            const sunGrad = ctx.createLinearGradient(0, horizonY - sunR * 1.4, 0, horizonY);
            sunGrad.addColorStop(0, '#fde047');
            sunGrad.addColorStop(0.55, '#fb7185');
            sunGrad.addColorStop(1, 'rgba(168,85,247,0.12)');
            ctx.save();
            ctx.beginPath();
            ctx.arc(cx, horizonY - sunR * 0.35, sunR, 0, Math.PI * 2);
            ctx.clip();
            ctx.fillStyle = sunGrad;
            ctx.globalAlpha = 0.45 + bass * 0.45;
            ctx.fillRect(cx - sunR, horizonY - sunR * 1.4, sunR * 2, sunR * 2);
            ctx.globalCompositeOperation = 'destination-out';
            ctx.fillStyle = '#000';
            for (let slice = 0; slice < 6; slice++) {
              const sy = horizonY - sunR * 0.05 - slice * (sunR * 0.14);
              ctx.fillRect(cx - sunR - 4, sy, sunR * 2 + 8, 2 + slice * 0.9);
            }
            ctx.restore();
            ctx.globalCompositeOperation = 'lighter';
          }

          // Upper ceiling hologram grid (extra sci-fi depth!)
          const rails = 16;
          for (let r = -rails; r <= rails; r++) {
            const bottomX = cx + r * (width / 10);
            const topX = cx + r * 14;
            const alpha = Math.max(0.06, 0.26 - Math.abs(r) * 0.012) + bass * 0.32;
            ctx.strokeStyle = hexToRgba(preset.accent, alpha);
            ctx.lineWidth = r === 0 ? 1.8 : 1.0;
            ctx.beginPath();
            ctx.moveTo(topX, horizonY);
            ctx.lineTo(bottomX, height);
            ctx.stroke();
          }

          const speed = scrollZ % 1;
          for (let z = 0; z < 14; z++) {
            const p = (z + speed) / 14;
            const persp = p * p * p;
            const y = horizonY + persp * floorH;
            const waveOffset = Math.sin(persp * 7 - t * 2.5) * (bass * 18 + kickImpulse * 14);
            ctx.strokeStyle = hexToRgba(z % 2 === 0 ? preset.accent : preset.secondary, persp * (0.28 + bass * 0.55));
            ctx.lineWidth = 0.8 + persp * (1.8 + kickImpulse * 1.4);
            ctx.beginPath();
            ctx.moveTo(0, y + waveOffset);
            ctx.lineTo(width, y + waveOffset);
            ctx.stroke();
          }

          // Bass-locked holographic skyline pillars
          const cols = 42;
          const bw = (width * 0.88) / cols;
          for (let i = 0; i < cols; i++) {
            const val = bands[Math.floor((i / cols) * BINS)];
            const bh = 3 + val * height * 0.28;
            const bx = width * 0.06 + i * bw;
            const barGrad = ctx.createLinearGradient(0, horizonY - bh, 0, horizonY);
            barGrad.addColorStop(0, hexToRgba(preset.secondary, 0.35 + val * 0.55));
            barGrad.addColorStop(1, hexToRgba(preset.accent, 0.08));
            ctx.fillStyle = barGrad;
            ctx.fillRect(bx + 1, horizonY - bh, Math.max(2, bw - 3), bh);
            if (val > 0.15) {
              ctx.fillStyle = `rgba(255,255,255,${0.4 + val * 0.55})`;
              ctx.fillRect(bx + 1, horizonY - bh, Math.max(2, bw - 3), 2);
            }
          }
          break;
        }

        case 'gargantua': {
          const bhR = dim * (0.105 + kickImpulse * 0.015);
          const halo = ctx.createRadialGradient(cx, cy, bhR * 0.8, cx, cy, bhR * (2.6 + bass * 0.9));
          halo.addColorStop(0, 'rgba(0,0,0,0)');
          halo.addColorStop(0.32, hexToRgba(preset.secondary, 0.25 + bass * 0.55));
          halo.addColorStop(0.58, hexToRgba(preset.accent, 0.12 + bass * 0.3));
          halo.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = halo;
          ctx.beginPath();
          ctx.arc(cx, cy, bhR * (2.6 + bass * 0.9), 0, Math.PI * 2);
          ctx.fill();

          strokeHolo(ctx, () => ctx.arc(cx, cy, bhR * (1.16 + bass * 0.14), Math.PI * 1.04, Math.PI * 1.96), preset.secondary, 2.5, 0.5 + bass * 0.45, true);
          strokeHolo(ctx, () => ctx.arc(cx, cy, bhR * (1.14 + bass * 0.11), Math.PI * 0.06, Math.PI * 0.94), preset.accent, 2.0, 0.4 + bass * 0.45, true);

          for (let d = 0; d < 7; d++) {
            const val = bands[(d * 8) % BINS];
            const rx = bhR * (1.65 + d * 0.25 + val * 0.35 + kickImpulse * 0.18);
            const ry = rx * (0.22 + val * 0.08);
            strokeHolo(
              ctx,
              () => ctx.ellipse(cx, cy, rx, ry, -0.14, 0, Math.PI * 2),
              d < 3 ? preset.secondary : preset.accent,
              1.7 - d * 0.12,
              0.38 + val * 0.55,
              d < 2 && val > 0.2
            );
          }

          for (let i = 0; i < 28; i++) {
            const a = nodes[i].a + rot * (0.8 + (i % 4) * 0.22);
            const rad = bhR * (1.5 + (i % 7) * 0.24 + bass * 0.2);
            const x = cx + Math.cos(a) * rad;
            const y = cy + Math.sin(a) * rad * 0.24;
            drawGlowOrb(ctx, i % 2 === 0 ? glowWhite : glowA, x, y, 4 + bands[i] * 8, 0.35 + bands[i] * 0.6);
          }

          ctx.save();
          ctx.globalCompositeOperation = 'source-over';
          const voidGrad = ctx.createRadialGradient(cx, cy, bhR * 0.72, cx, cy, bhR * 1.04);
          voidGrad.addColorStop(0, 'rgba(2, 4, 12, 0.97)');
          voidGrad.addColorStop(0.88, 'rgba(2, 4, 12, 0.88)');
          voidGrad.addColorStop(1, 'rgba(2, 4, 12, 0)');
          ctx.fillStyle = voidGrad;
          ctx.beginPath();
          ctx.arc(cx, cy, bhR * 1.04, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
          break;
        }

        case 'hyper-prism': {
          const verts4D = [
            [-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1],
            [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1],
          ];
          const edges = [
            [0, 1], [1, 2], [2, 3], [3, 0],
            [4, 5], [5, 6], [6, 7], [7, 4],
            [0, 4], [1, 5], [2, 6], [3, 7],
          ];
          const projectCube = (scale: number, rx: number, ry: number) => {
            const cX = Math.cos(rx), sX = Math.sin(rx);
            const cY = Math.cos(ry), sY = Math.sin(ry);
            return verts4D.map(([x, y, z]) => {
              const x1 = x * cY - z * sY;
              const z1 = x * sY + z * cY;
              const y2 = y * cX - z1 * sX;
              const z2 = y * sX + z1 * cX;
              const persp = 3.2 / (3.2 - z2 * 0.85);
              return { x: cx + x1 * scale * persp, y: cy + y2 * scale * persp };
            });
          };

          const outerPts = projectCube(dim * (0.13 + bass * 0.075 + kickImpulse * 0.045), rot * 0.75 + 0.4, rot * 0.95 + 0.6);
          const innerPts = projectCube(dim * (0.065 + mid * 0.055 + kickImpulse * 0.03), -rot * 1.05 + 0.2, rot * 0.55 + 0.3);

          for (let i = 0; i < 8; i++) {
            strokeHolo(
              ctx,
              () => {
                ctx.moveTo(innerPts[i].x, innerPts[i].y);
                ctx.lineTo(outerPts[i].x, outerPts[i].y);
              },
              preset.secondary,
              1.1,
              0.28 + bass * 0.55,
              false
            );
          }

          for (const [a, b] of edges) {
            strokeHolo(ctx, () => { ctx.moveTo(outerPts[a].x, outerPts[a].y); ctx.lineTo(outerPts[b].x, outerPts[b].y); }, preset.accent, 1.8, 0.45 + bass * 0.5, true);
            strokeHolo(ctx, () => { ctx.moveTo(innerPts[a].x, innerPts[a].y); ctx.lineTo(innerPts[b].x, innerPts[b].y); }, preset.secondary, 1.4, 0.42 + mid * 0.5, true);
          }

          for (const pt of outerPts) {
            drawGlowOrb(ctx, glowA, pt.x, pt.y, 5 + kickImpulse * 9, 0.45 + bass * 0.5);
          }
          for (const pt of innerPts) {
            drawGlowOrb(ctx, glowWhite, pt.x, pt.y, 4 + treble * 7, 0.45 + mid * 0.5);
          }
          break;
        }

        case 'aether-aurora': {
          const rays = 28;
          for (let r = 0; r < rays; r++) {
            const rx = (r / (rays - 1)) * width;
            const val = bands[Math.floor((r / rays) * BINS)];
            const rayTop = height * (0.06 + val * 0.04);
            const rayBot = rayTop + height * (0.14 + val * 0.38 + kickImpulse * 0.12);
            const rg = ctx.createLinearGradient(0, rayTop, 0, rayBot);
            rg.addColorStop(0, 'rgba(0,0,0,0)');
            rg.addColorStop(0.35, hexToRgba(r % 2 === 0 ? preset.accent : preset.secondary, 0.1 + val * 0.42));
            rg.addColorStop(1, 'rgba(0,0,0,0)');
            ctx.fillStyle = rg;
            ctx.fillRect(rx - 12, rayTop, 24, rayBot - rayTop);
          }
          for (let l = 0; l < 3; l++) {
            const baseY = height * (0.18 + l * 0.08);
            const color = l % 2 === 0 ? preset.accent : preset.secondary;
            strokeHolo(
              ctx,
              () => {
                for (let x = 0; x <= width; x += 16) {
                  const bin = Math.min(BINS - 1, Math.floor((x / width) * BINS));
                  const amp = 4 + bands[bin] * 78;
                  const y = baseY + Math.sin(x * 0.009 + t * (1.2 + l * 0.3) + l) * amp;
                  if (x === 0) ctx.moveTo(x, y);
                  else ctx.lineTo(x, y);
                }
              },
              color,
              1.6,
              0.38 + bass * 0.55,
              l === 0
            );
          }
          break;
        }

        case 'plasma-horizon': {
          const layers = 6;
          for (let l = 0; l < layers; l++) {
            const frac = l / (layers - 1);
            const baseY = height * (0.48 + frac * 0.28);
            const color = l % 2 === 0 ? preset.accent : preset.secondary;
            const pathPts: Array<{ x: number; y: number }> = [];
            for (let x = 0; x <= width; x += 16) {
              const bin = Math.min(BINS - 1, Math.floor((x / width) * BINS));
              const amp = (4 + bands[bin] * 105 + kickImpulse * 20) * (1 - frac * 0.28);
              const y =
                baseY -
                Math.abs(Math.sin(x * 0.008 + t * (1.2 + l * 0.25) + l)) * amp * 0.75 -
                bands[bin] * 24;
              pathPts.push({ x, y });
            }

            ctx.beginPath();
            ctx.moveTo(0, height);
            for (const p of pathPts) ctx.lineTo(p.x, p.y);
            ctx.lineTo(width, height);
            ctx.closePath();
            const curtainGrad = ctx.createLinearGradient(0, baseY - 85, 0, baseY + 120);
            curtainGrad.addColorStop(0, hexToRgba(color, 0.1 + bass * 0.3));
            curtainGrad.addColorStop(1, 'rgba(0,0,0,0)');
            ctx.fillStyle = curtainGrad;
            ctx.fill();

            strokeHolo(
              ctx,
              () => {
                for (let i = 0; i < pathPts.length; i++) {
                  if (i === 0) ctx.moveTo(pathPts[i].x, pathPts[i].y);
                  else ctx.lineTo(pathPts[i].x, pathPts[i].y);
                }
              },
              color,
              1.6 - frac * 0.35,
              0.35 + bass * 0.55 - frac * 0.12,
              l < 2
            );
          }
          break;
        }

        case 'warp-drive':
        case 'quantum-fountain': {
          for (let i = 0; i < nodes.length; i++) {
            const n = nodes[i];
            const val = bands[i % BINS];
            if (presetId === 'warp-drive') {
              const prog = (n.z + scrollZ * 0.45) % 1;
              const streak = 0.03 + bass * 0.14 + kickImpulse * 0.1;
              const prevProg = Math.max(0.01, prog - streak);
              const maxR = Math.max(width, height) * 0.68;
              const x1 = cx + Math.cos(n.a) * prevProg * maxR;
              const y1 = cy + Math.sin(n.a) * prevProg * maxR;
              const x2 = cx + Math.cos(n.a) * prog * maxR;
              const y2 = cy + Math.sin(n.a) * prog * maxR;
              strokeHolo(
                ctx,
                () => { ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); },
                i % 2 === 0 ? preset.accent : preset.secondary,
                1.2 + prog * (1.2 + bass * 1.8),
                prog * (0.28 + bass * 0.65),
                prog > 0.4 && bass > 0.25
              );
              drawGlowOrb(ctx, i % 2 === 0 ? glowA : glowB, x2, y2, 3 + prog * (4 + val * 8), prog * (0.4 + bass * 0.55));
            } else {
              const prog = (n.z + scrollZ * 0.28) % 1;
              const angle = n.a + rot * 0.25;
              const spread = prog * dim * (0.28 + val * 0.28 + kickImpulse * 0.1);
              const x = cx + Math.cos(angle) * spread;
              const y = cy + Math.sin(angle) * spread * 0.72 - Math.sin(prog * Math.PI) * (40 + bass * 90);
              drawGlowOrb(
                ctx,
                i % 2 === 0 ? glowA : glowB,
                x,
                y,
                n.size * (0.5 + val * 1.4 + kickImpulse * 0.5) * (1 - prog * 0.4),
                (1 - prog * 0.65) * (0.35 + val * 0.6)
              );
            }
          }
          if (presetId === 'warp-drive') {
            drawGlowOrb(ctx, glowWhite, cx, cy, dim * (0.05 + bass * 0.08 + kickImpulse * 0.06), 0.35 + kickImpulse * 0.6);
          }
          break;
        }

        case 'mecha-visor': {
          const visorW = Math.min(width * 0.42, dim * 0.56);
          const visorH = dim * (0.26 + bass * 0.04);
          strokeHolo(
            ctx,
            () => {
              ctx.moveTo(cx - visorW, cy - visorH * 0.5);
              ctx.lineTo(cx - visorW * 0.65, cy - visorH);
              ctx.lineTo(cx + visorW * 0.65, cy - visorH);
              ctx.lineTo(cx + visorW, cy - visorH * 0.5);
              ctx.moveTo(cx - visorW, cy + visorH * 0.5);
              ctx.lineTo(cx - visorW * 0.65, cy + visorH);
              ctx.lineTo(cx + visorW * 0.65, cy + visorH);
              ctx.lineTo(cx + visorW, cy + visorH * 0.5);
            },
            preset.accent,
            1.7,
            0.42 + bass * 0.5,
            true
          );
          const pitchShift = (bass - 0.3) * 28;
          for (let r = -3; r <= 3; r++) {
            const ry = cy + r * 26 + pitchShift;
            const rw = r === 0 ? visorW * (0.42 + kickImpulse * 0.12) : visorW * (0.26 - Math.abs(r) * 0.04);
            strokeHolo(
              ctx,
              () => {
                ctx.moveTo(cx - rw, ry);
                ctx.lineTo(cx - 18, ry);
                ctx.moveTo(cx + 18, ry);
                ctx.lineTo(cx + rw, ry);
              },
              r === 0 ? preset.secondary : preset.accent,
              r === 0 ? 2.0 : 1.1,
              r === 0 ? 0.5 + bass * 0.45 : 0.25 + mid * 0.45,
              r === 0
            );
          }
          for (const side of [-1, 1]) {
            for (let k = 0; k < 8; k++) {
              const val = bands[(k * 6) % BINS];
              const y = cy - visorH * 0.55 + k * ((visorH * 1.1) / 7);
              const x0 = cx + side * (visorW * 0.72);
              const len = 4 + val * 56;
              ctx.fillStyle = hexToRgba(k % 2 === 0 ? preset.accent : preset.secondary, 0.35 + val * 0.6);
              ctx.fillRect(side < 0 ? x0 - len : x0, y - 2, len, 4);
            }
          }
          break;
        }

        case 'orbital-hud':
        case 'target-lock': {
          const sweepA = rot * 1.2;
          const radScale = 1 + bass * 0.12 + kickImpulse * 0.08;
          const coneGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, dim * 0.36 * radScale);
          coneGrad.addColorStop(0, hexToRgba(preset.accent, 0.12 + bass * 0.3));
          coneGrad.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = coneGrad;
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.arc(cx, cy, dim * 0.36 * radScale, sweepA, sweepA + 0.55);
          ctx.closePath();
          ctx.fill();

          drawSegmentedHudRing(ctx, cx, cy, dim * 0.14 * radScale, rot, 4, 0.26, preset.accent, 2.0, 0.45 + bass * 0.5);
          drawSegmentedHudRing(ctx, cx, cy, dim * 0.24 * (1 + mid * 0.08), -rot * 0.7, 8, 0.35, preset.secondary, 1.4, 0.38 + mid * 0.5);
          drawSegmentedHudRing(ctx, cx, cy, dim * 0.32 + kickImpulse * 16, rot * 0.4, 24, 0.45, preset.accent, 1.1, 0.35 + kickImpulse * 0.5);

          const brkW = Math.min(width * 0.34, dim * 0.38);
          const brkH = dim * 0.2;
          for (const side of [-1, 1]) {
            const bx = cx + side * brkW;
            strokeHolo(
              ctx,
              () => {
                ctx.moveTo(bx - side * 18, cy - brkH);
                ctx.lineTo(bx, cy - brkH + 14);
                ctx.lineTo(bx, cy + brkH - 14);
                ctx.lineTo(bx - side * 18, cy + brkH);
              },
              preset.secondary,
              1.8,
              0.42 + kickImpulse * 0.5,
              true
            );
            for (let k = 0; k < 10; k++) {
              const val = bands[(k * 5) % BINS];
              const y = cy - brkH * 0.7 + k * ((brkH * 1.4) / 9);
              const len = 3 + val * 44;
              ctx.fillStyle = hexToRgba(preset.accent, 0.35 + val * 0.6);
              ctx.fillRect(side < 0 ? bx + 8 : bx - 8 - len, y - 2, len, 4);
            }
          }

          if (presetId === 'target-lock') {
            for (let c = 0; c < 4; c++) {
              const ca = (c * Math.PI) / 2;
              const rIn = dim * (0.055 + kickImpulse * 0.04);
              const rOut = rIn + 18 + bass * 14;
              strokeHolo(
                ctx,
                () => {
                  ctx.moveTo(cx + Math.cos(ca) * rIn, cy + Math.sin(ca) * rIn);
                  ctx.lineTo(cx + Math.cos(ca) * rOut, cy + Math.sin(ca) * rOut);
                },
                preset.accent,
                2.0,
                0.5 + kickImpulse * 0.45,
                true
              );
            }
          }
          break;
        }

        case 'neural-web': {
          const count = 24;
          const pts: Array<{ x: number; y: number; e: number }> = [];
          for (let i = 0; i < count; i++) {
            const val = bands[(i * 2) % BINS];
            const a = (i / count) * Math.PI * 2 + rot * (i % 2 === 0 ? 0.35 : -0.25);
            const r = dim * (0.11 + (i % 3) * 0.075 + val * 0.14 + kickImpulse * 0.04);
            pts.push({
              x: cx + Math.cos(a) * r * (width > height ? 1.25 : 0.95),
              y: cy + Math.sin(a) * r,
              e: val,
            });
          }
          for (let i = 0; i < count; i++) {
            for (let j = i + 1; j < count; j++) {
              const dx = pts[i].x - pts[j].x;
              const dy = pts[i].y - pts[j].y;
              const d2 = dx * dx + dy * dy;
              const maxD = dim * (0.22 + bass * 0.07);
              if (d2 < maxD * maxD) {
                const strength = 1 - Math.sqrt(d2) / maxD;
                const edgeEnergy = clamp01((pts[i].e + pts[j].e) * 0.65 + kickImpulse * 0.35);
                strokeHolo(
                  ctx,
                  () => { ctx.moveTo(pts[i].x, pts[i].y); ctx.lineTo(pts[j].x, pts[j].y); },
                  (i + j) % 2 === 0 ? preset.accent : preset.secondary,
                  1.0 + strength * 0.8,
                  strength * (0.2 + edgeEnergy * 0.72),
                  false
                );
              }
            }
          }
          for (let i = 0; i < count; i++) {
            drawGlowOrb(ctx, i % 3 === 0 ? glowB : glowA, pts[i].x, pts[i].y, 5 + pts[i].e * 15, 0.35 + pts[i].e * 0.6);
          }
          break;
        }

        case 'sonic-vortex':
        case 'void-portal': {
          const rings = 10;
          for (let r = 0; r < rings; r++) {
            const val = bands[(r * 5) % BINS];
            const prog = (scrollZ * 0.38 + r / rings) % 1;
            const rad =
              presetId === 'sonic-vortex'
                ? (1 - prog) * dim * (0.3 + bass * 0.12 + kickImpulse * 0.06)
                : dim * (0.16 + val * 0.09 + kickImpulse * 0.04);
            const tilt = presetId === 'sonic-vortex' ? 0.55 : 0.92;
            strokeHolo(
              ctx,
              () => ctx.ellipse(cx, cy, Math.max(8, rad), Math.max(6, rad * tilt), rot * (r % 2 === 0 ? 0.5 : -0.4), 0, Math.PI * 2),
              r % 2 === 0 ? preset.accent : preset.secondary,
              1.6,
              presetId === 'sonic-vortex' ? prog * (0.35 + bass * 0.55) : 0.32 + val * 0.62,
              r < 4 && bass > 0.2
            );
          }

          for (let i = 0; i < 32; i++) {
            const val = bands[i % BINS];
            const a = (i / 32) * Math.PI * 2 + rot * 1.9;
            const rad = dim * (0.17 + val * 0.12 + kickImpulse * 0.04);
            const px = cx + Math.cos(a) * rad;
            const py = cy + Math.sin(a) * rad * (presetId === 'sonic-vortex' ? 0.55 : 0.92);
            const streak = 4 + val * 28 + kickImpulse * 16;
            const tx = px - Math.sin(a) * streak;
            const ty = py + Math.cos(a) * streak * (presetId === 'sonic-vortex' ? 0.55 : 0.92);
            strokeHolo(ctx, () => { ctx.moveTo(px, py); ctx.lineTo(tx, ty); }, i % 2 === 0 ? preset.accent : preset.secondary, 1.4, 0.35 + val * 0.6, val > 0.3);
            drawGlowOrb(ctx, glowWhite, px, py, 3.5 + val * 6, 0.35 + val * 0.6);
          }
          break;
        }

        case 'solar-corona': {
          const coreR = dim * (0.11 + bass * 0.085 + kickImpulse * 0.055);
          const cg = ctx.createRadialGradient(cx, cy, 0, cx, cy, coreR * 2.8);
          cg.addColorStop(0, `rgba(255,255,255,${0.4 + kickImpulse * 0.55})`);
          cg.addColorStop(0.22, hexToRgba(preset.accent, 0.32 + bass * 0.55));
          cg.addColorStop(0.58, hexToRgba(preset.secondary, 0.1 + bass * 0.28));
          cg.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = cg;
          ctx.beginPath();
          ctx.arc(cx, cy, coreR * 2.8, 0, Math.PI * 2);
          ctx.fill();

          const flareW = dim * (0.28 + bass * 0.35 + kickImpulse * 0.25);
          const fGrad = ctx.createLinearGradient(cx - flareW, cy, cx + flareW, cy);
          fGrad.addColorStop(0, 'rgba(0,0,0,0)');
          fGrad.addColorStop(0.5, `rgba(255,255,255,${0.2 + kickImpulse * 0.65})`);
          fGrad.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = fGrad;
          ctx.fillRect(cx - flareW, cy - 2, flareW * 2, 4);

          for (let i = 0; i < 40; i++) {
            const val = bands[i % BINS];
            const a = (i / 40) * Math.PI * 2 + rot * 0.3;
            const len = coreR * (1.05 + val * 1.7 + kickImpulse * 0.4);
            strokeHolo(
              ctx,
              () => {
                ctx.moveTo(cx + Math.cos(a) * coreR * 0.72, cy + Math.sin(a) * coreR * 0.72);
                ctx.lineTo(cx + Math.cos(a) * len, cy + Math.sin(a) * len);
              },
              i % 2 === 0 ? preset.accent : preset.secondary,
              1.8,
              0.28 + val * 0.65,
              val > 0.35
            );
          }

          drawSegmentedHudRing(ctx, cx, cy, coreR * 1.48, -rot * 0.5, 8, 0.3, preset.accent, 1.6, 0.38 + bass * 0.5);
          break;
        }

        case 'supernova': {
          const coreR = dim * (0.1 + bass * 0.08 + kickImpulse * 0.08);
          const sg = ctx.createRadialGradient(cx, cy, 0, cx, cy, coreR * 3.1);
          sg.addColorStop(0, `rgba(255,255,255,${0.45 + kickImpulse * 0.52})`);
          sg.addColorStop(0.22, hexToRgba(preset.accent, 0.3 + bass * 0.55));
          sg.addColorStop(0.55, hexToRgba(preset.secondary, 0.1 + bass * 0.3));
          sg.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = sg;
          ctx.beginPath();
          ctx.arc(cx, cy, coreR * 3.1, 0, Math.PI * 2);
          ctx.fill();

          for (const ang of [0, Math.PI / 2, Math.PI / 4, -Math.PI / 4]) {
            const len = dim * (ang === 0 || ang === Math.PI / 2 ? 0.36 : 0.2) * (0.4 + bass * 0.6 + kickImpulse * 0.55);
            strokeHolo(
              ctx,
              () => {
                ctx.moveTo(cx - Math.cos(ang) * len, cy - Math.sin(ang) * len);
                ctx.lineTo(cx + Math.cos(ang) * len, cy + Math.sin(ang) * len);
              },
              ang === 0 ? '#ffffff' : preset.secondary,
              ang === 0 ? 1.8 : 1.1,
              0.35 + kickImpulse * 0.6,
              true
            );
          }

          for (let i = 0; i < 36; i++) {
            const val = bands[i % BINS];
            const prog = (nodes[i].z + scrollZ * 0.35) % 1;
            const a = nodes[i].a + rot * 0.15;
            const r = prog * dim * (0.36 + bass * 0.16);
            drawGlowOrb(ctx, i % 2 === 0 ? glowA : glowB, cx + Math.cos(a) * r, cy + Math.sin(a) * r, (1 - prog * 0.45) * (4 + val * 10), (1 - prog * 0.6) * (0.3 + val * 0.65));
          }
          break;
        }

        case 'chrono-gyro':
        case 'orion-ring': {
          const ringCount = presetId === 'orion-ring' ? 5 : 4;
          for (let r = 0; r < ringCount; r++) {
            const val = bands[(r * 10) % BINS];
            const rx = dim * (0.13 + r * 0.055 + val * 0.08 + kickImpulse * 0.03);
            const ry = presetId === 'orion-ring' ? rx * 0.27 : Math.max(12, rx * Math.abs(Math.cos(rot * (0.5 + r * 0.25) + r * 0.5)));
            const tilt = presetId === 'orion-ring' ? -0.26 : rot * 0.25 + r * 0.7;
            strokeHolo(ctx, () => ctx.ellipse(cx, cy, rx, ry, tilt, 0, Math.PI * 2), r % 2 === 0 ? preset.accent : preset.secondary, 2.0 - r * 0.18, 0.42 + val * 0.52, r < 2);
          }
          drawGlowOrb(ctx, glowA, cx, cy, dim * (0.06 + bass * 0.06 + kickImpulse * 0.05), 0.5 + bass * 0.45);
          drawGlowOrb(ctx, glowWhite, cx, cy, dim * (0.025 + kickImpulse * 0.025), 0.6 + kickImpulse * 0.4);
          break;
        }

        case 'neon-pillars': {
          const pillars = 16;
          for (let i = 0; i < pillars; i++) {
            const sideOffset = i - (pillars - 1) / 2;
            const norm = sideOffset / ((pillars - 1) / 2);
            const val = bands[Math.floor((i / pillars) * BINS)];
            const persp = 0.65 + (1 - Math.abs(norm)) * 0.55;
            const px = cx + norm * width * 0.44;
            const pw = Math.max(8, (width / pillars) * 0.36 * persp);
            const ph = (16 + val * height * 0.44 + kickImpulse * 18) * persp;
            const py = bottomY - ph * 0.5 - Math.abs(norm) * 24;

            const mg = ctx.createLinearGradient(0, py - ph * 0.5, 0, py + ph * 0.5);
            mg.addColorStop(0, 'rgba(0,0,0,0)');
            mg.addColorStop(0.5, hexToRgba(i % 2 === 0 ? preset.accent : preset.secondary, 0.18 + val * 0.65));
            mg.addColorStop(1, 'rgba(0,0,0,0)');
            ctx.fillStyle = mg;
            ctx.fillRect(px - pw * 0.5, py - ph * 0.5, pw, ph);

            strokeHolo(ctx, () => ctx.rect(px - pw * 0.5, py - ph * 0.38, pw, ph * 0.76), i % 2 === 0 ? preset.accent : preset.secondary, 1.1, 0.24 + val * 0.65, val > 0.45);
            if (val > 0.25) {
              drawGlowOrb(ctx, i % 2 === 0 ? glowA : glowB, px, py - ph * 0.38, 5 + val * 8, val * 0.8);
            }
          }
          break;
        }

        case 'holo-eq': {
          const cols = 38;
          const totalW = width * 0.88;
          const bw = totalW / cols;
          const startX = (width - totalW) * 0.5;
          for (let i = 0; i < cols; i++) {
            const idx = Math.floor((i / cols) * BINS);
            const val = bands[idx];
            const peak = peaks[idx];
            const h = Math.max(3, val * height * 0.4 + (i < 10 ? kickImpulse * 18 : 0));
            const ph = Math.max(3, peak * height * 0.4);
            const x = startX + i * bw;
            const w = Math.max(3, bw - 4);

            const bg = ctx.createLinearGradient(0, bottomY - h, 0, bottomY);
            bg.addColorStop(0, hexToRgba(preset.accent, 0.35 + val * 0.6));
            bg.addColorStop(0.55, hexToRgba(preset.secondary, 0.2 + val * 0.35));
            bg.addColorStop(1, hexToRgba(preset.secondary, 0.04));
            ctx.fillStyle = bg;
            ctx.fillRect(x + 2, bottomY - h, w, h);

            if (val > 0.06 || peak > 0.06) {
              ctx.fillStyle = `rgba(248,250,255,${0.4 + peak * 0.55})`;
              ctx.fillRect(x + 2, bottomY - ph - 4, w, 2.2);
            }

            const refH = h * 0.25;
            const rg = ctx.createLinearGradient(0, bottomY, 0, bottomY + refH);
            rg.addColorStop(0, hexToRgba(preset.accent, val * 0.28));
            rg.addColorStop(1, 'rgba(0,0,0,0)');
            ctx.fillStyle = rg;
            ctx.fillRect(x + 2, bottomY + 2, w, refH);
          }
          break;
        }

        case 'mirror-reactor':
        case 'prism-wave': {
          const channels = presetId === 'prism-wave' ? ['#22d3ee', '#f472b6', '#fde047'] : [preset.accent, preset.secondary];
          for (let ch = 0; ch < channels.length; ch++) {
            const phaseShift = ch * (0.28 + treble * 0.45);
            const buildMirrorWave = (dir: number) => {
              for (let x = 0; x <= width; x += 12) {
                const idx = Math.min(BINS - 1, Math.floor((x / width) * BINS));
                const env = Math.sin((x / width) * Math.PI);
                const amp = (2 + bands[idx] * 125 + kickImpulse * 22) * env;
                const y = cy + dir * (amp * (0.55 + 0.45 * Math.sin(x * 0.025 + t * 3.8 + phaseShift)));
                if (x === 0) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
              }
            };
            strokeHolo(ctx, () => buildMirrorWave(1), channels[ch], 2.0, 0.38 + bass * 0.55, ch === 0);
            strokeHolo(ctx, () => buildMirrorWave(-1), channels[ch], 2.0, 0.38 + bass * 0.55, ch === 0);
          }
          strokeHolo(ctx, () => { ctx.moveTo(width * 0.06, cy); ctx.lineTo(width * 0.94, cy); }, '#ffffff', 1.4, 0.22 + kickImpulse * 0.72, true);
          break;
        }

        case 'laser-matrix': {
          const emitters = 6;
          for (let e = 0; e < emitters; e++) {
            const val = bands[(e * 9) % BINS];
            const ox = width * (0.1 + (e / (emitters - 1)) * 0.8);
            const oy = height;
            const angle = -Math.PI / 2 + Math.sin(t * 1.15 + e * 1.15) * (0.28 + bass * 0.42);
            const tx = ox + Math.cos(angle) * height * 1.15;
            const ty = oy + Math.sin(angle) * height * 1.15;
            const color = e % 2 === 0 ? preset.accent : preset.secondary;

            ctx.beginPath();
            ctx.moveTo(ox, oy);
            ctx.lineTo(tx - 24, ty);
            ctx.lineTo(tx + 24, ty);
            ctx.closePath();
            const bg = ctx.createLinearGradient(ox, oy, tx, ty);
            bg.addColorStop(0, hexToRgba(color, 0.08 + val * 0.38 + kickImpulse * 0.14));
            bg.addColorStop(1, 'rgba(0,0,0,0)');
            ctx.fillStyle = bg;
            ctx.fill();

            strokeHolo(ctx, () => { ctx.moveTo(ox, oy); ctx.lineTo(tx, ty); }, color, 1.6, 0.3 + val * 0.65, val > 0.25);
          }
          break;
        }

        case 'photon-dna':
        case 'triple-helix': {
          const strands = presetId === 'triple-helix' ? 3 : 2;
          const pts = 32;
          const startX = width * 0.09;
          const span = width * 0.82;
          const strandPoints: Array<Array<{ x: number; y: number }>> = Array.from({ length: strands }, () => []);

          for (let i = 0; i < pts; i++) {
            const x = startX + (i / (pts - 1)) * span;
            const val = bands[Math.floor((i / pts) * BINS)];
            const amp = 10 + val * 96 + kickImpulse * 20;
            for (let s = 0; s < strands; s++) {
              const phase = (s * Math.PI * 2) / strands;
              const y = cy + Math.sin(i * 0.35 + t * 2.2 + phase) * amp;
              strandPoints[s].push({ x, y });
            }
          }

          if (strands === 2) {
            for (let i = 0; i < pts; i += 2) {
              const val = bands[Math.floor((i / pts) * BINS)];
              strokeHolo(
                ctx,
                () => { ctx.moveTo(strandPoints[0][i].x, strandPoints[0][i].y); ctx.lineTo(strandPoints[1][i].x, strandPoints[1][i].y); },
                preset.secondary,
                1.0,
                0.18 + val * 0.55,
                false
              );
            }
          }

          for (let s = 0; s < strands; s++) {
            const col = s === 0 ? preset.accent : s === 1 ? preset.secondary : '#fde047';
            strokeHolo(
              ctx,
              () => {
                for (let i = 0; i < pts; i++) {
                  const pt = strandPoints[s][i];
                  if (i === 0) ctx.moveTo(pt.x, pt.y);
                  else ctx.lineTo(pt.x, pt.y);
                }
              },
              col,
              1.8,
              0.42 + bass * 0.52,
              true
            );
            for (let i = 0; i < pts; i += 3) {
              const val = bands[Math.floor((i / pts) * BINS)];
              drawGlowOrb(ctx, s === 0 ? glowA : glowB, strandPoints[s][i].x, strandPoints[s][i].y, 4 + val * 8, 0.4 + val * 0.55);
            }
          }
          break;
        }

        case 'cyber-hex': {
          const hexR = Math.max(24, dim * 0.055);
          const dx = hexR * 1.732;
          const dy = hexR * 1.5;
          const cols = Math.ceil(width / dx) + 2;
          const rows = Math.ceil(height / dy) + 2;
          for (let row = 0; row < rows; row++) {
            for (let col = 0; col < cols; col++) {
              const hx = col * dx + (row % 2 === 1 ? dx * 0.5 : 0);
              const hy = row * dy;
              const dist = Math.hypot(hx - cx, hy - cy) / (dim * 0.55);
              if (dist > 1.05) continue;
              const wave = Math.sin(dist * 8 - scrollZ * 4.2);
              const energy = clamp01((wave * 0.5 + 0.5) * (bass * 0.9 + kickImpulse * 0.5) * (1 - dist * 0.6));
              if (energy < 0.12) continue;
              ctx.beginPath();
              for (let s = 0; s < 6; s++) {
                const a = (s / 6) * Math.PI * 2 + Math.PI / 6;
                const vx = hx + Math.cos(a) * (hexR - 2);
                const vy = hy + Math.sin(a) * (hexR - 2);
                if (s === 0) ctx.moveTo(vx, vy);
                else ctx.lineTo(vx, vy);
              }
              ctx.closePath();
              ctx.fillStyle = hexToRgba(preset.accent, energy * 0.26);
              ctx.fill();
              ctx.strokeStyle = hexToRgba(preset.secondary, energy * 0.72);
              ctx.lineWidth = 1.3;
              ctx.stroke();
            }
          }
          break;
        }

        case 'subspace-sonar': {
          for (let r = 1; r <= 4; r++) {
            strokeHolo(ctx, () => ctx.arc(cx, cy, r * dim * (0.09 + bass * 0.012), 0, Math.PI * 2), preset.accent, 1.2, 0.28 + bass * 0.25, false);
          }
          const sweep = rot * 1.5;
          const sGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, dim * 0.38);
          sGrad.addColorStop(0, hexToRgba(preset.accent, 0.18 + bass * 0.35));
          sGrad.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = sGrad;
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.arc(cx, cy, dim * 0.38, sweep - 0.65, sweep);
          ctx.closePath();
          ctx.fill();
          strokeHolo(
            ctx,
            () => {
              ctx.moveTo(cx, cy);
              ctx.lineTo(cx + Math.cos(sweep) * dim * 0.38, cy + Math.sin(sweep) * dim * 0.38);
            },
            preset.accent,
            2.0,
            0.55 + bass * 0.4,
            true
          );
          for (const sw of shockwaves) {
            strokeHolo(ctx, () => ctx.arc(cx, cy, sw.r * dim * 0.55, 0, Math.PI * 2), preset.secondary, 1.6, sw.alpha * 0.78, true);
          }
          for (let i = 0; i < 8; i++) {
            const ba = nodes[i].a + 0.5;
            const br = dim * (0.1 + nodes[i].rNorm * 0.25);
            const diff = Math.abs((sweep - ba + Math.PI * 4) % (Math.PI * 2));
            if (diff < 1.2) {
              drawGlowOrb(ctx, glowA, cx + Math.cos(ba) * br, cy + Math.sin(ba) * br, 6 + kickImpulse * 9, (1 - diff / 1.2) * (0.4 + bass * 0.6));
            }
          }
          break;
        }

        case 'ion-thruster': {
          for (const side of [-1, 1]) {
            const tx = cx + side * dim * 0.22;
            const ty = cy;
            const plumeLen = dim * (0.16 + bass * 0.2 + kickImpulse * 0.12);
            const grad = ctx.createRadialGradient(tx, ty, 0, tx, ty, plumeLen);
            grad.addColorStop(0, `rgba(255,255,255,${0.4 + kickImpulse * 0.55})`);
            grad.addColorStop(0.28, hexToRgba(preset.accent, 0.28 + bass * 0.5));
            grad.addColorStop(0.68, hexToRgba(preset.secondary, 0.1 + bass * 0.2));
            grad.addColorStop(1, 'rgba(0,0,0,0)');
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(tx, ty, plumeLen, 0, Math.PI * 2);
            ctx.fill();
            drawSegmentedHudRing(ctx, tx, ty, dim * (0.08 + kickImpulse * 0.03), rot * side, 6, 0.28, preset.accent, 1.7, 0.45 + bass * 0.5);
            for (let d = 1; d <= 4; d++) {
              const r = dim * (0.1 + d * 0.04 + bass * 0.04);
              strokeHolo(ctx, () => ctx.arc(tx, ty, r, -0.5, 0.5), preset.secondary, 1.4, (0.45 - d * 0.08) * (0.4 + bass * 0.7), false);
              strokeHolo(ctx, () => ctx.arc(tx, ty, r, Math.PI - 0.5, Math.PI + 0.5), preset.secondary, 1.4, (0.45 - d * 0.08) * (0.4 + bass * 0.7), false);
            }
          }
          break;
        }

        case 'cryo-nebula': {
          for (let i = 0; i < 6; i++) {
            const val = bands[(i * 9) % BINS];
            const nx = cx + Math.sin(t * 0.55 + i * 1.4) * width * 0.24;
            const ny = cy + Math.cos(t * 0.45 + i * 1.7) * height * 0.16;
            const nr = dim * (0.12 + val * 0.18 + kickImpulse * 0.06);
            const col = i % 2 === 0 ? preset.accent : preset.secondary;
            const ng = ctx.createRadialGradient(nx, ny, 0, nx, ny, nr);
            ng.addColorStop(0, hexToRgba(col, 0.14 + val * 0.42));
            ng.addColorStop(0.55, hexToRgba(col, 0.06 + val * 0.12));
            ng.addColorStop(1, 'rgba(0,0,0,0)');
            ctx.fillStyle = ng;
            ctx.beginPath();
            ctx.arc(nx, ny, nr, 0, Math.PI * 2);
            ctx.fill();
          }
          for (let s = 0; s < 24; s++) {
            const sx = cx + Math.cos(nodes[s].a + rot * 0.18) * dim * nodes[s].rNorm * 0.45;
            const sy = cy + Math.sin(nodes[s].a + rot * 0.18) * dim * nodes[s].rNorm * 0.35;
            drawGlowOrb(ctx, glowWhite, sx, sy, 2.5 + bands[s] * 7, 0.3 + bands[s] * 0.65);
          }
          break;
        }

        case 'magnetic-flux': {
          const poleDist = dim * (0.18 + kickImpulse * 0.03);
          for (let f = -5; f <= 5; f++) {
            if (f === 0) continue;
            const val = bands[(Math.abs(f) * 8) % BINS];
            const arcH = f * dim * (0.04 + val * 0.045 + kickImpulse * 0.02);
            strokeHolo(
              ctx,
              () => {
                ctx.moveTo(cx - poleDist, cy);
                ctx.bezierCurveTo(cx - poleDist * 0.5, cy + arcH * 1.6, cx + poleDist * 0.5, cy + arcH * 1.6, cx + poleDist, cy);
              },
              Math.abs(f) % 2 === 0 ? preset.accent : preset.secondary,
              1.5,
              0.38 + val * 0.55 - Math.abs(f) * 0.04,
              Math.abs(f) <= 2 && bass > 0.2
            );
          }
          drawGlowOrb(ctx, glowA, cx - poleDist, cy, 12 + kickImpulse * 18, 0.5 + bass * 0.5);
          drawGlowOrb(ctx, glowB, cx + poleDist, cy, 12 + kickImpulse * 18, 0.5 + bass * 0.5);
          break;
        }

        case 'spectral-blade': {
          for (let l = 0; l < 4; l++) {
            const col = l % 2 === 0 ? preset.accent : preset.secondary;
            strokeHolo(
              ctx,
              () => {
                const steps = 64;
                for (let i = 0; i <= steps; i++) {
                  const p = (i / steps) * Math.PI * 2;
                  const val = bands[i % BINS];
                  const rx = width * (0.28 + bass * 0.12 + kickImpulse * 0.05);
                  const ry = height * (0.12 + val * 0.18);
                  const x = cx + Math.sin(p * 2 + t * (1.0 + l * 0.18) + l) * rx;
                  const y = cy + Math.sin(p * 3 - t * 1.3 + l * 0.9) * ry;
                  if (i === 0) ctx.moveTo(x, y);
                  else ctx.lineTo(x, y);
                }
              },
              col,
              1.7,
              0.38 + bass * 0.55,
              l < 2
            );
          }
          break;
        }

        case 'cyber-rain': {
          const cols = 30;
          const cw = width / cols;
          for (let c = 0; c < cols; c++) {
            const val = bands[Math.floor((c / cols) * BINS)];
            const headY = ((scrollZ * (110 + val * 220) + c * 113) % (height + 120)) - 60;
            const tailH = 40 + val * 140 + kickImpulse * 40;
            const cg = ctx.createLinearGradient(0, headY - tailH, 0, headY);
            cg.addColorStop(0, 'rgba(0,0,0,0)');
            cg.addColorStop(0.75, hexToRgba(preset.accent, 0.25 + val * 0.55));
            cg.addColorStop(1, `rgba(240,253,244,${0.4 + val * 0.55})`);
            ctx.fillStyle = cg;
            ctx.fillRect(c * cw + cw * 0.4, headY - tailH, 2.5, tailH);
            drawGlowOrb(ctx, glowA, c * cw + cw * 0.4 + 1.2, headY, 3 + val * 7, 0.35 + val * 0.6);
          }
          break;
        }

        case 'holo-mandala': {
          const layers = 3;
          for (let l = 0; l < layers; l++) {
            const val = bands[(l * 12) % BINS];
            const petals = 8 + l * 4;
            const rBase = dim * (0.1 + l * 0.075 + bass * 0.06);
            const rAmp = dim * (0.02 + val * 0.095 + kickImpulse * 0.03);
            strokeHolo(
              ctx,
              () => {
                const steps = 96;
                for (let i = 0; i <= steps; i++) {
                  const a = (i / steps) * Math.PI * 2;
                  const rr = rBase + Math.cos(a * petals + rot * (l % 2 === 0 ? 1 : -1)) * rAmp;
                  const x = cx + Math.cos(a) * rr;
                  const y = cy + Math.sin(a) * rr;
                  if (i === 0) ctx.moveTo(x, y);
                  else ctx.lineTo(x, y);
                }
              },
              l % 2 === 0 ? preset.accent : preset.secondary,
              1.6,
              0.4 + val * 0.55 - l * 0.08,
              l === 0
            );
          }
          drawGlowOrb(ctx, glowWhite, cx, cy, 8 + kickImpulse * 12, 0.5 + bass * 0.48);
          break;
        }

        case 'omega-field':
        default: {
          const edgeGlow = 16 + bass * 48 + kickImpulse * 28;
          const topG = ctx.createLinearGradient(0, 0, 0, edgeGlow);
          topG.addColorStop(0, hexToRgba(preset.accent, 0.14 + bass * 0.42 + kickImpulse * 0.25));
          topG.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = topG;
          ctx.fillRect(0, 0, width, edgeGlow);

          const botG = ctx.createLinearGradient(0, height - edgeGlow, 0, height);
          botG.addColorStop(0, 'rgba(0,0,0,0)');
          botG.addColorStop(1, hexToRgba(preset.secondary, 0.14 + bass * 0.42 + kickImpulse * 0.25));
          ctx.fillStyle = botG;
          ctx.fillRect(0, height - edgeGlow, width, edgeGlow);

          const scanY = ((scrollZ * 0.18) % 1) * height;
          const sg = ctx.createLinearGradient(0, scanY - 22, 0, scanY + 22);
          sg.addColorStop(0, 'rgba(0,0,0,0)');
          sg.addColorStop(0.5, hexToRgba(preset.accent, 0.12 + kickImpulse * 0.35));
          sg.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = sg;
          ctx.fillRect(0, scanY - 22, width, 44);

          const pad = 16;
          const bLen = Math.min(54, dim * 0.11) + kickImpulse * 12;
          const corners = [
            [pad, pad, 1, 1],
            [width - pad, pad, -1, 1],
            [pad, height - pad, 1, -1],
            [width - pad, height - pad, -1, -1],
          ];
          for (const [kx, ky, sx, sy] of corners) {
            strokeHolo(
              ctx,
              () => {
                ctx.moveTo(kx + sx * bLen, ky);
                ctx.lineTo(kx, ky);
                ctx.lineTo(kx, ky + sy * bLen);
              },
              preset.accent,
              1.8,
              0.42 + bass * 0.52,
              true
            );
          }
          break;
        }
      }

      ctx.restore();
    };

    rafId = window.requestAnimationFrame(renderFrame);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', updateSize);
      ctx.clearRect(0, 0, width, height);
    };
  }, [presetId, suspended, playback.isPlaying, audioElRef]);

  if (!presetId || suspended) {
    return null;
  }

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[18] h-full w-full"
    />
  );
}
