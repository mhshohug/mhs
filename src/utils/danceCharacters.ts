import {
  DanceCameraMode,
  DancerSkeletonPose,
  DanceStyle,
  DuetMode,
  Vec3,
} from './danceChoreography';

export interface DanceCameraState {
  panX: number; // stage units (-0.5..0.5)
  panY: number; // vertical shift in height units
  zoom: number; // 0.85..1.65
  yaw: number; // camera orbit azimuth rad (-0.65..0.65)
  pitch: number; // camera vertical tilt rad (-0.28..0.28)
  roll: number; // subtle dutch tilt rad (-0.06..0.06)
  beatPulse: number; // 0..1 subtle beat kick
}

export interface ProjectedPoint {
  x: number;
  y: number;
  z: number;
  scale: number;
}

export interface DancerStylePalette {
  boyJacket: string;
  boyJacketLight: string;
  boyJacketShade: string;
  boyJacketLapel: string;
  boyShirt: string;
  boyPantsLight: string;
  boyPants: string;
  boyPantsShade: string;
  boyShoeUpper: string;
  boyShoeUpperShade: string;
  boyShoeSole: string;
  boyShoeAccent: string;
  girlTop: string;
  girlTopLight: string;
  girlTopShade: string;
  girlSkirt: string;
  girlSkirtLight: string;
  girlSkirtShade: string;
  girlTrim: string;
  girlHeel: string;
  girlHeelLight: string;
  girlHeelShade: string;
  spotTint: string;
}

const STYLE_PALETTES: Record<DanceStyle, DancerStylePalette> = {
  indian: {
    boyJacket: '#1e293b',
    boyJacketLight: '#334155',
    boyJacketShade: '#0b1120',
    boyJacketLapel: '#475569',
    boyShirt: '#f8fafc',
    boyPantsLight: '#273549',
    boyPants: '#111827',
    boyPantsShade: '#030712',
    boyShoeUpper: '#1f2937',
    boyShoeUpperShade: '#090d16',
    boyShoeSole: '#f8fafc',
    boyShoeAccent: '#f59e0b',
    girlTop: '#e11d48',
    girlTopLight: '#fb7185',
    girlTopShade: '#9f1239',
    girlSkirt: '#be123c',
    girlSkirtLight: '#f43f5e',
    girlSkirtShade: '#7f1d1d',
    girlTrim: '#fbbf24',
    girlHeel: '#e11d48',
    girlHeelLight: '#fda4af',
    girlHeelShade: '#881337',
    spotTint: 'rgba(244, 63, 94, 0.34)',
  },
  hiphop: {
    boyJacket: '#0f172a',
    boyJacketLight: '#1e293b',
    boyJacketShade: '#020617',
    boyJacketLapel: '#334155',
    boyShirt: '#f1f5f9',
    boyPantsLight: '#27272a',
    boyPants: '#18181b',
    boyPantsShade: '#09090b',
    boyShoeUpper: '#0284c7',
    boyShoeUpperShade: '#0c4a6e',
    boyShoeSole: '#ffffff',
    boyShoeAccent: '#38bdf8',
    girlTop: '#9333ea',
    girlTopLight: '#c084fc',
    girlTopShade: '#581c87',
    girlSkirt: '#18181b',
    girlSkirtLight: '#3f3f46',
    girlSkirtShade: '#09090b',
    girlTrim: '#e879f9',
    girlHeel: '#ec4899',
    girlHeelLight: '#f9a8d4',
    girlHeelShade: '#9d174d',
    spotTint: 'rgba(168, 85, 247, 0.34)',
  },
  freestyle: {
    boyJacket: '#1d4ed8',
    boyJacketLight: '#3b82f6',
    boyJacketShade: '#172554',
    boyJacketLapel: '#60a5fa',
    boyShirt: '#ffffff',
    boyPantsLight: '#334155',
    boyPants: '#1e293b',
    boyPantsShade: '#0f172a',
    boyShoeUpper: '#dc2626',
    boyShoeUpperShade: '#7f1d1d',
    boyShoeSole: '#ffffff',
    boyShoeAccent: '#fca5a5',
    girlTop: '#059669',
    girlTopLight: '#34d399',
    girlTopShade: '#064e3b',
    girlSkirt: '#0f172a',
    girlSkirtLight: '#334155',
    girlSkirtShade: '#020617',
    girlTrim: '#5eead4',
    girlHeel: '#f59e0b',
    girlHeelLight: '#fde68a',
    girlHeelShade: '#b45309',
    spotTint: 'rgba(52, 211, 153, 0.32)',
  },
  classic: {
    boyJacket: '#111827',
    boyJacketLight: '#1f2937',
    boyJacketShade: '#030712',
    boyJacketLapel: '#374151',
    boyShirt: '#ffffff',
    boyPantsLight: '#1e293b',
    boyPants: '#0f172a',
    boyPantsShade: '#020617',
    boyShoeUpper: '#18181b',
    boyShoeUpperShade: '#050505',
    boyShoeSole: '#e2e8f0',
    boyShoeAccent: '#d4af37',
    girlTop: '#7e22ce',
    girlTopLight: '#a855f7',
    girlTopShade: '#4c1d95',
    girlSkirt: '#9333ea',
    girlSkirtLight: '#c084fc',
    girlSkirtShade: '#581c87',
    girlTrim: '#facc15',
    girlHeel: '#e11d48',
    girlHeelLight: '#fda4af',
    girlHeelShade: '#881337',
    spotTint: 'rgba(147, 51, 234, 0.34)',
  },
};

export interface HairStrandState {
  angleOffset: number;
  angularVel: number;
  lift: number;
  liftVel: number;
}

export interface HairSimState {
  initialized: boolean;
  prevHeadX: number;
  prevHeadY: number;
  prevYaw: number;
  headVelX: number;
  headVelY: number;
  yawVel: number;
  spikeBounce: number;
  spikeVel: number;
  strands: HairStrandState[];
}

export function createHairSimState(): HairSimState {
  return {
    initialized: false,
    prevHeadX: 0,
    prevHeadY: 0,
    prevYaw: 0,
    headVelX: 0,
    headVelY: 0,
    yawVel: 0,
    spikeBounce: 0,
    spikeVel: 0,
    strands: Array.from({ length: 7 }, () => ({
      angleOffset: 0,
      angularVel: 0,
      lift: 0,
      liftVel: 0,
    })),
  };
}

export function stepHairSim(
  sim: HairSimState,
  headPt: ProjectedPoint,
  facingYaw: number,
  isPlaying: boolean,
  tSec: number,
  dt: number
): void {
  const safeDt = Math.min(0.045, Math.max(0.002, dt));
  if (!sim.initialized) {
    sim.initialized = true;
    sim.prevHeadX = headPt.x;
    sim.prevHeadY = headPt.y;
    sim.prevYaw = facingYaw;
    return;
  }

  const rawVx = (headPt.x - sim.prevHeadX) / safeDt;
  const rawVy = (headPt.y - sim.prevHeadY) / safeDt;
  const dYawRaw = Math.atan2(Math.sin(facingYaw - sim.prevYaw), Math.cos(facingYaw - sim.prevYaw));
  const rawYawVel = dYawRaw / safeDt;

  sim.prevHeadX = headPt.x;
  sim.prevHeadY = headPt.y;
  sim.prevYaw = facingYaw;

  const smoothK = 1 - Math.exp(-safeDt * 14);
  sim.headVelX += (Math.max(-900, Math.min(900, rawVx)) - sim.headVelX) * smoothK;
  sim.headVelY += (Math.max(-900, Math.min(900, rawVy)) - sim.headVelY) * smoothK;
  sim.yawVel += (Math.max(-14, Math.min(14, rawYawVel)) - sim.yawVel) * smoothK;

  const spikeTarget = Math.max(-0.28, Math.min(0.32, -sim.headVelY * 0.00055));
  const spikeAccel = (spikeTarget - sim.spikeBounce) * 180 - sim.spikeVel * 14;
  sim.spikeVel += spikeAccel * safeDt;
  sim.spikeBounce += sim.spikeVel * safeDt;

  const ambientWind = isPlaying ? Math.sin(tSec * 2.8) * 0.08 : Math.sin(tSec * 1.3) * 0.03;
  const horizDrag = -sim.headVelX * 0.00145;
  const spinFlare = Math.min(0.58, Math.abs(sim.yawVel) * 0.055);
  const vertLift = Math.max(-0.18, Math.min(0.45, -sim.headVelY * 0.0008 + spinFlare));

  for (let i = 0; i < sim.strands.length; i++) {
    const s = sim.strands[i];
    const sideBias = (i - 3) / 3;
    const phaseWave = isPlaying
      ? Math.sin(tSec * 5.2 + i * 0.85) * 0.09
      : Math.sin(tSec * 1.9 + i * 0.7) * 0.025;

    const targetAngle =
      horizDrag * (0.75 + Math.abs(sideBias) * 0.45) +
      ambientWind +
      phaseWave +
      sideBias * spinFlare * 0.95 -
      sim.yawVel * 0.045;
    const stiffness = 62 + (i % 3) * 14;
    const damping = 8.4;

    const angAcc = (targetAngle - s.angleOffset) * stiffness - s.angularVel * damping;
    s.angularVel += angAcc * safeDt;
    s.angleOffset = Math.max(-1.05, Math.min(1.05, s.angleOffset + s.angularVel * safeDt));

    const targetLift = Math.max(0, vertLift + Math.abs(s.angleOffset) * 0.25);
    const liftAcc = (targetLift - s.lift) * 70 - s.liftVel * 9.5;
    s.liftVel += liftAcc * safeDt;
    s.lift = Math.max(-0.15, Math.min(0.75, s.lift + s.liftVel * safeDt));
  }
}

export function createInitialCameraState(): DanceCameraState {
  return {
    panX: 0,
    panY: 0,
    zoom: 1,
    yaw: 0,
    pitch: 0.04,
    roll: 0,
    beatPulse: 0,
  };
}

export function computeCameraTarget(
  mode: DanceCameraMode,
  isPlaying: boolean,
  beatFloat: number,
  liveEnergy: number,
  tSec: number
): DanceCameraState {
  if (!isPlaying) {
    return {
      panX: Math.sin(tSec * 0.35) * 0.012,
      panY: 0.02,
      zoom: 1.03,
      yaw: Math.sin(tSec * 0.28) * 0.04,
      pitch: 0.03,
      roll: 0,
      beatPulse: 0,
    };
  }

  const beatPhase = beatFloat * Math.PI * 2;
  const barPhase = beatFloat * Math.PI * 0.5;
  const beatKick = Math.pow(Math.max(0, Math.sin(beatPhase)), 3) * liveEnergy;

  switch (mode) {
    case 'wide_two_shot':
      return {
        panX: Math.sin(barPhase * 0.5) * 0.05,
        panY: 0.01,
        zoom: 0.98 + beatKick * 0.04,
        yaw: Math.sin(barPhase * 0.4) * 0.09,
        pitch: 0.04,
        roll: Math.sin(barPhase * 0.3) * 0.01,
        beatPulse: beatKick,
      };
    case 'medium_groove':
      return {
        panX: Math.sin(barPhase * 0.7) * 0.07,
        panY: 0.02,
        zoom: 1.13 + beatKick * 0.05,
        yaw: Math.sin(barPhase * 0.6) * 0.15,
        pitch: 0.05,
        roll: Math.sin(barPhase * 0.5) * 0.014,
        beatPulse: beatKick,
      };
    case 'closeup_duo':
      return {
        panX: Math.sin(barPhase * 0.55) * 0.04,
        panY: -0.12,
        zoom: 1.32 + beatKick * 0.05,
        yaw: Math.sin(barPhase * 0.45) * 0.13,
        pitch: 0.02,
        roll: Math.sin(barPhase * 0.4) * 0.012,
        beatPulse: beatKick,
      };
    case 'low_hero':
      return {
        panX: Math.sin(barPhase * 0.6) * 0.05,
        panY: 0.05,
        zoom: 1.2 + beatKick * 0.07,
        yaw: Math.sin(barPhase * 0.5) * 0.2,
        pitch: -0.14,
        roll: Math.sin(barPhase * 0.6) * 0.02,
        beatPulse: beatKick,
      };
    case 'orbit_pan':
      return {
        panX: Math.sin(barPhase * 0.35) * 0.06,
        panY: 0.02,
        zoom: 1.12 + Math.cos(barPhase * 0.5) * 0.06 + beatKick * 0.04,
        yaw: Math.sin(barPhase * 0.42) * 0.42,
        pitch: 0.07 + Math.cos(barPhase * 0.4) * 0.04,
        roll: Math.sin(barPhase * 0.42) * 0.018,
        beatPulse: beatKick,
      };
    case 'drop_zoom':
      return {
        panX: Math.sin(beatPhase * 0.5) * 0.04,
        panY: -0.04,
        zoom: 1.18 + beatKick * 0.15,
        yaw: Math.sin(barPhase * 0.8) * 0.18,
        pitch: -0.04 + beatKick * 0.04,
        roll: Math.sin(beatPhase * 0.5) * 0.024 * liveEnergy,
        beatPulse: beatKick,
      };
    case 'side_angle':
      return {
        panX: Math.cos(barPhase * 0.3) * 0.05,
        panY: 0.02,
        zoom: 1.16 + beatKick * 0.05,
        yaw: (Math.sin(barPhase * 0.25) >= 0 ? 1 : -1) * 0.34 + Math.sin(barPhase * 0.5) * 0.07,
        pitch: 0.06,
        roll: Math.sin(barPhase * 0.4) * 0.014,
        beatPulse: beatKick,
      };
  }
}

export function stepCameraState(
  cur: DanceCameraState,
  target: DanceCameraState,
  dt: number
): DanceCameraState {
  const k = 1 - Math.exp(-Math.min(0.1, dt) * 4.8);
  const pulseK = 1 - Math.exp(-Math.min(0.1, dt) * 14);
  return {
    panX: cur.panX + (target.panX - cur.panX) * k,
    panY: cur.panY + (target.panY - cur.panY) * k,
    zoom: cur.zoom + (target.zoom - cur.zoom) * k,
    yaw: cur.yaw + (target.yaw - cur.yaw) * k,
    pitch: cur.pitch + (target.pitch - cur.pitch) * k,
    roll: cur.roll + (target.roll - cur.roll) * k,
    beatPulse: cur.beatPulse + (target.beatPulse - cur.beatPulse) * pulseK,
  };
}

export function projectStagePoint(
  world: Vec3,
  cam: DanceCameraState,
  canvasW: number,
  canvasH: number,
  baseCharHeightPx: number
): ProjectedPoint {
  const dx = world.x - cam.panX;
  const dy = world.y - 0.50 - cam.panY;
  const dz = world.z;

  const cy = Math.cos(cam.yaw);
  const sy = Math.sin(cam.yaw);
  const rx = dx * cy - dz * sy;
  const rz = dx * sy + dz * cy;

  const cp = Math.cos(cam.pitch);
  const sp = Math.sin(cam.pitch);
  const py = dy * cp - rz * sp;
  const pz = dy * sp + rz * cp;

  const zDist = Math.max(1.2, 3.2 - pz);
  const persp = (3.2 / zDist) * cam.zoom;

  const sxRaw = rx * persp * baseCharHeightPx;
  const syRaw = -py * persp * baseCharHeightPx;

  const cr = Math.cos(cam.roll);
  const sr = Math.sin(cam.roll);
  const sx = sxRaw * cr - syRaw * sr;
  const syRoll = sxRaw * sr + syRaw * cr;

  const anchorX = canvasW * 0.5;
  const anchorY = canvasH * 0.58;

  return {
    x: anchorX + sx,
    y: anchorY + syRoll,
    z: pz,
    scale: persp,
  };
}

export function computeDuetPartnerPlacement(
  duetMode: DuetMode,
  isPlaying: boolean,
  beatFloat: number,
  tSec: number
): { boyOffset: Vec3; girlOffset: Vec3; boyYawBias: number; girlYawBias: number } {
  if (!isPlaying) {
    return {
      boyOffset: { x: -0.24, y: 0, z: 0.01 },
      girlOffset: { x: 0.24, y: 0, z: -0.01 },
      boyYawBias: 0.08,
      girlYawBias: -0.08,
    };
  }

  const bar = beatFloat * 0.25;
  switch (duetMode) {
    case 'partner_orbit': {
      const theta = bar * Math.PI * 0.85;
      const rx = 0.28;
      const rz = 0.19;
      const bx = -Math.cos(theta) * rx;
      const bz = Math.sin(theta) * rz;
      return {
        boyOffset: { x: bx, y: 0, z: bz },
        girlOffset: { x: -bx, y: 0, z: -bz },
        boyYawBias: Math.sin(theta) * 0.22,
        girlYawBias: -Math.sin(theta) * 0.22,
      };
    }
    case 'boy_lead':
      return {
        boyOffset: { x: -0.14 + Math.sin(tSec * 1.1) * 0.03, y: 0, z: 0.13 },
        girlOffset: { x: 0.23, y: 0, z: -0.1 },
        boyYawBias: 0.05,
        girlYawBias: -0.14,
      };
    case 'girl_lead':
      return {
        boyOffset: { x: -0.23, y: 0, z: -0.1 },
        girlOffset: { x: 0.14 + Math.sin(tSec * 1.1) * 0.03, y: 0, z: 0.13 },
        boyYawBias: 0.14,
        girlYawBias: -0.05,
      };
    case 'mirror':
      return {
        boyOffset: { x: -0.25 - Math.sin(bar * Math.PI) * 0.04, y: 0, z: 0 },
        girlOffset: { x: 0.25 + Math.sin(bar * Math.PI) * 0.04, y: 0, z: 0 },
        boyYawBias: 0.13,
        girlYawBias: -0.13,
      };
    case 'call_response':
      return {
        boyOffset: { x: -0.26, y: 0, z: Math.sin(bar * Math.PI) * 0.07 },
        girlOffset: { x: 0.26, y: 0, z: -Math.sin(bar * Math.PI) * 0.07 },
        boyYawBias: 0.1,
        girlYawBias: -0.1,
      };
    case 'sync':
    default:
      return {
        boyOffset: { x: -0.23, y: 0, z: 0.02 },
        girlOffset: { x: 0.23, y: 0, z: -0.02 },
        boyYawBias: 0.04,
        girlYawBias: -0.04,
      };
  }
}

export function drawStageLightingAndFloor(
  ctx: CanvasRenderingContext2D,
  cam: DanceCameraState,
  style: DanceStyle,
  boyOffset: Vec3,
  girlOffset: Vec3,
  canvasW: number,
  canvasH: number,
  baseCharHeightPx: number,
  dayWeight: number,
  isPlaying: boolean,
  liveEnergy: number
) {
  const palette = STYLE_PALETTES[style];
  const centerFloor = projectStagePoint({ x: 0, y: 0, z: 0 }, cam, canvasW, canvasH, baseCharHeightPx);
  const boyFloor = projectStagePoint({ x: boyOffset.x, y: 0, z: boyOffset.z }, cam, canvasW, canvasH, baseCharHeightPx);
  const girlFloor = projectStagePoint({ x: girlOffset.x, y: 0, z: girlOffset.z }, cam, canvasW, canvasH, baseCharHeightPx);

  const nightBoost = 1.0 - dayWeight * 0.35;
  const stageRadiusX = baseCharHeightPx * 0.78 * centerFloor.scale;
  const stageRadiusY = stageRadiusX * 0.22;

  const floorGrad = ctx.createRadialGradient(
    centerFloor.x,
    centerFloor.y,
    stageRadiusX * 0.08,
    centerFloor.x,
    centerFloor.y,
    stageRadiusX
  );
  const ringAlpha = isPlaying ? (0.38 + liveEnergy * 0.24) * nightBoost : 0.2 * nightBoost;
  floorGrad.addColorStop(0, palette.spotTint);
  floorGrad.addColorStop(0.58, `rgba(255, 255, 255, ${(ringAlpha * 0.28).toFixed(3)})`);
  floorGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');

  ctx.save();
  ctx.beginPath();
  ctx.ellipse(centerFloor.x, centerFloor.y, stageRadiusX, stageRadiusY, cam.roll, 0, Math.PI * 2);
  ctx.fillStyle = floorGrad;
  ctx.fill();

  ctx.beginPath();
  ctx.ellipse(
    centerFloor.x,
    centerFloor.y,
    stageRadiusX * 0.88,
    stageRadiusY * 0.88,
    cam.roll,
    0,
    Math.PI * 2
  );
  ctx.strokeStyle = `rgba(255, 255, 255, ${(isPlaying ? 0.14 + liveEnergy * 0.12 : 0.08).toFixed(3)})`;
  ctx.lineWidth = 1.2;
  ctx.stroke();

  if (isPlaying) {
    const beamAlpha = (0.11 + liveEnergy * 0.1 + cam.beatPulse * 0.06) * nightBoost;
    for (const target of [boyFloor, girlFloor]) {
      const beamTopX = target.x + (target.x < canvasW * 0.5 ? -canvasW * 0.08 : canvasW * 0.08);
      const beamGrad = ctx.createLinearGradient(beamTopX, 0, target.x, target.y);
      beamGrad.addColorStop(0, `rgba(255, 248, 225, ${(beamAlpha * 0.85).toFixed(3)})`);
      beamGrad.addColorStop(0.75, `rgba(255, 245, 215, ${(beamAlpha * 0.34).toFixed(3)})`);
      beamGrad.addColorStop(1, 'rgba(255, 245, 215, 0)');

      const wFoot = baseCharHeightPx * 0.26 * target.scale;
      ctx.beginPath();
      ctx.moveTo(beamTopX - wFoot * 0.25, 0);
      ctx.lineTo(beamTopX + wFoot * 0.25, 0);
      ctx.lineTo(target.x + wFoot, target.y);
      ctx.lineTo(target.x - wFoot, target.y);
      ctx.closePath();
      ctx.fillStyle = beamGrad;
      ctx.fill();
    }
  }

  for (const footCenter of [boyFloor, girlFloor]) {
    const rx = baseCharHeightPx * 0.17 * footCenter.scale;
    const ry = rx * 0.24;
    const shGrad = ctx.createRadialGradient(footCenter.x, footCenter.y, 1, footCenter.x, footCenter.y, rx);
    shGrad.addColorStop(0, 'rgba(2, 6, 20, 0.65)');
    shGrad.addColorStop(1, 'rgba(2, 6, 20, 0)');
    ctx.beginPath();
    ctx.ellipse(footCenter.x, footCenter.y, rx, ry, cam.roll, 0, Math.PI * 2);
    ctx.fillStyle = shGrad;
    ctx.fill();
  }
  ctx.restore();
}

function addOffset(v: Vec3, off: Vec3): Vec3 {
  return { x: v.x + off.x, y: v.y + off.y, z: v.z + off.z };
}

function perpNorm(a: { x: number; y: number }, b: { x: number; y: number }): { x: number; y: number } {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len = Math.hypot(dx, dy) || 1;
  return { x: -dy / len, y: dx / len };
}

/**
 * Draws an entire 2-segment limb (shoulder->elbow->wrist or hip->knee->ankle) as ONE
 * continuous seamless organic anatomical mesh with smooth Bezier joint curvature and
 * muscle contours—ZERO pasted-on circular joint seams!
 */
function drawSeamlessLimb(
  ctx: CanvasRenderingContext2D,
  p0: ProjectedPoint,
  p1: ProjectedPoint,
  p2: ProjectedPoint,
  r0: number,
  r1: number,
  r2: number,
  upperBulge: number,
  lowerBulge: number,
  lightColor: string,
  midColor: string,
  shadowColor: string,
  capStart = false,
  capEnd = false
) {
  const n01 = perpNorm(p0, p1);
  const n12 = perpNorm(p1, p2);
  let n1x = n01.x + n12.x;
  let n1y = n01.y + n12.y;
  const n1Len = Math.hypot(n1x, n1y);
  if (n1Len < 0.05) {
    n1x = n01.x;
    n1y = n01.y;
  } else {
    n1x /= n1Len;
    n1y /= n1Len;
  }

  // Midpoints for natural bicep/thigh & forearm/calf curvature
  const uMidX = (p0.x + p1.x) * 0.5;
  const uMidY = (p0.y + p1.y) * 0.5;
  const lMidX = (p1.x + p2.x) * 0.5;
  const lMidY = (p1.y + p2.y) * 0.5;
  const rUpper = (r0 + r1) * 0.5 * (1 + upperBulge);
  const rLower = (r1 + r2) * 0.5 * (1 + lowerBulge);

  // Outer (+) points and Inner (-) points
  const p0OutX = p0.x + n01.x * r0;
  const p0OutY = p0.y + n01.y * r0;
  const p0InX = p0.x - n01.x * r0;
  const p0InY = p0.y - n01.y * r0;

  const p1OutX = p1.x + n1x * r1;
  const p1OutY = p1.y + n1y * r1;
  const p1InX = p1.x - n1x * r1;
  const p1InY = p1.y - n1y * r1;

  const p2OutX = p2.x + n12.x * r2;
  const p2OutY = p2.y + n12.y * r2;
  const p2InX = p2.x - n12.x * r2;
  const p2InY = p2.y - n12.y * r2;

  ctx.save();
  const grad = ctx.createLinearGradient(p0InX, p0InY, p0OutX, p0OutY);
  grad.addColorStop(0, lightColor);
  grad.addColorStop(0.55, midColor);
  grad.addColorStop(1, shadowColor);

  ctx.beginPath();
  ctx.moveTo(p0OutX, p0OutY);
  ctx.quadraticCurveTo(uMidX + n01.x * rUpper, uMidY + n01.y * rUpper, p1OutX, p1OutY);
  ctx.quadraticCurveTo(lMidX + n12.x * rLower, lMidY + n12.y * rLower, p2OutX, p2OutY);
  if (capEnd) {
    const aOut = Math.atan2(n12.y, n12.x);
    ctx.arc(p2.x, p2.y, r2, aOut, aOut + Math.PI);
  } else {
    ctx.lineTo(p2InX, p2InY);
  }
  ctx.quadraticCurveTo(lMidX - n12.x * rLower, lMidY - n12.y * rLower, p1InX, p1InY);
  ctx.quadraticCurveTo(uMidX - n01.x * rUpper, uMidY - n01.y * rUpper, p0InX, p0InY);
  if (capStart) {
    const aIn = Math.atan2(-n01.y, -n01.x);
    ctx.arc(p0.x, p0.y, r0, aIn, aIn + Math.PI);
  } else {
    ctx.closePath();
  }
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.restore();
}

// Sculpted single-segment organic limb (neck, upper cuff transition, etc.) without round ball joints
function drawSmoothSingleLimb(
  ctx: CanvasRenderingContext2D,
  p1: ProjectedPoint,
  p2: ProjectedPoint,
  r1: number,
  r2: number,
  lightColor: string,
  midColor: string,
  shadowColor: string
) {
  const n = perpNorm(p1, p2);
  ctx.save();
  const grad = ctx.createLinearGradient(p1.x - n.x * r1, p1.y - n.y * r1, p1.x + n.x * r1, p1.y + n.y * r1);
  grad.addColorStop(0, lightColor);
  grad.addColorStop(0.55, midColor);
  grad.addColorStop(1, shadowColor);

  ctx.beginPath();
  ctx.moveTo(p1.x + n.x * r1, p1.y + n.y * r1);
  ctx.lineTo(p2.x + n.x * r2, p2.y + n.y * r2);
  ctx.lineTo(p2.x - n.x * r2, p2.y - n.y * r2);
  ctx.lineTo(p1.x - n.x * r1, p1.y - n.y * r1);
  ctx.closePath();
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.restore();
}

/**
 * Visible sculpted anatomical hand: continuous wrist-to-palm bridge, tapered thumb,
 * and 4 individually filled, contoured fingers with natural curl & mudra pose!
 */
function drawSculptedHand(
  ctx: CanvasRenderingContext2D,
  wrist: ProjectedPoint,
  elbow: ProjectedPoint,
  side: 'L' | 'R',
  scale: number,
  pxH: number,
  role: 'boy' | 'girl',
  skinLight: string,
  skinMid: string,
  skinShadow: string,
  mudra: DancerSkeletonPose['handMudra']
) {
  const dx = wrist.x - elbow.x;
  const dy = wrist.y - elbow.y;
  const ang = Math.atan2(dy, dx);
  const mirror = side === 'L' ? -1 : 1;

  // Proper human hand proportions (~0.048 * pxH wrist-to-fingertip) so fingers are clearly visible!
  const palmLen = pxH * (role === 'boy' ? 0.024 : 0.022) * scale;
  const palmW = pxH * (role === 'boy' ? 0.0115 : 0.0098) * scale;
  const wristW = pxH * (role === 'boy' ? 0.017 : 0.013) * scale;

  ctx.save();
  ctx.translate(wrist.x, wrist.y);
  ctx.rotate(ang);

  const handGrad = ctx.createLinearGradient(0, -palmW * 1.4, palmLen * 1.6, palmW * 1.4);
  handGrad.addColorStop(0, skinLight);
  handGrad.addColorStop(0.6, skinMid);
  handGrad.addColorStop(1, skinShadow);

  // Continuous Wrist-to-Palm Silhouette (no ball joint!)
  ctx.beginPath();
  ctx.moveTo(-palmLen * 0.14, -wristW * 0.72);
  ctx.quadraticCurveTo(palmLen * 0.35, -palmW * 1.08, palmLen, -palmW * 0.92);
  ctx.lineTo(palmLen * 1.04, palmW * 0.92);
  ctx.quadraticCurveTo(palmLen * 0.35, palmW * 1.08, -palmLen * 0.14, wristW * 0.72);
  ctx.closePath();
  ctx.fillStyle = handGrad;
  ctx.fill();

  // Helper to draw a sculpted tapered anatomical digit polygon
  const drawDigit = (
    bx: number,
    by: number,
    angle: number,
    len: number,
    baseR: number,
    tipR: number,
    curlCurve: number,
    shadeTint: string
  ) => {
    const dirX = Math.cos(angle);
    const dirY = Math.sin(angle);
    const nx = -dirY;
    const ny = dirX;
    const midX = bx + dirX * len * 0.54 + nx * curlCurve * len;
    const midY = by + dirY * len * 0.54 + ny * curlCurve * len;
    const tipX = bx + Math.cos(angle + curlCurve * 0.45) * len;
    const tipY = by + Math.sin(angle + curlCurve * 0.45) * len;
    const midR = (baseR + tipR) * 0.54;

    ctx.beginPath();
    ctx.moveTo(bx + nx * baseR, by + ny * baseR);
    ctx.quadraticCurveTo(midX + nx * midR, midY + ny * midR, tipX + nx * tipR, tipY + ny * tipR);
    ctx.arc(tipX, tipY, tipR, Math.atan2(ny, nx), Math.atan2(-ny, -nx));
    ctx.quadraticCurveTo(midX - nx * midR, midY - ny * midR, bx - nx * baseR, by - ny * baseR);
    ctx.closePath();
    ctx.fillStyle = shadeTint;
    ctx.fill();
    // Subtle edge separation so adjacent fingers read crisply against each other
    ctx.strokeStyle = 'rgba(130, 74, 52, 0.25)';
    ctx.lineWidth = Math.max(0.65, baseR * 0.22);
    ctx.stroke();
  };

  // Sculpted Thumb
  const thumbAngles: Record<DancerSkeletonPose['handMudra'], number> = {
    relaxed: 0.78,
    mudra: 0.46,
    open_flare: 0.96,
    point: 0.65,
    fist_groove: 0.42,
  };
  drawDigit(
    palmLen * 0.28,
    palmW * 0.78 * mirror,
    thumbAngles[mudra] * mirror,
    palmLen * 0.88,
    palmW * 0.26,
    palmW * 0.14,
    -0.12 * mirror,
    skinMid
  );

  // 4 Distinct Sculpted Tapered Fingers
  const fingers = [
    { yOff: -0.72, len: 1.02, spread: -0.22 }, // Index
    { yOff: -0.24, len: 1.14, spread: -0.04 }, // Middle
    { yOff: 0.24, len: 1.03, spread: 0.14 },   // Ring
    { yOff: 0.72, len: 0.82, spread: 0.34 },   // Pinky
  ];

  for (let i = 0; i < fingers.length; i++) {
    const f = fingers[i];
    let fLen = palmLen * f.len;
    let fAngle = f.spread * (mudra === 'open_flare' ? 1.55 : mudra === 'mudra' ? 1.35 : 1.0);
    let fCurl = 0.08 * mirror;

    if (mudra === 'point') {
      if (i === 0) {
        fLen = palmLen * 1.16;
        fAngle = -0.05;
        fCurl = 0.02;
      } else {
        fLen = palmLen * 0.46;
        fAngle = f.spread * 0.45;
        fCurl = 0.36 * mirror;
      }
    } else if (mudra === 'fist_groove') {
      fLen = palmLen * 0.48;
      fAngle = f.spread * 0.35;
      fCurl = 0.38 * mirror;
    } else if (mudra === 'mudra') {
      if (i === 0) {
        fLen = palmLen * 0.88;
        fAngle = 0.12 * mirror;
        fCurl = 0.24 * mirror;
      } else {
        fLen = palmLen * f.len * 1.06;
        fCurl = -0.1 * mirror;
      }
    } else if (mudra === 'open_flare') {
      fLen = palmLen * f.len * 1.08;
      fCurl = -0.06 * mirror;
    }

    drawDigit(
      palmLen * 0.96,
      f.yOff * palmW,
      fAngle,
      fLen,
      palmW * (i === 3 ? 0.19 : 0.22),
      palmW * (i === 3 ? 0.10 : 0.125),
      fCurl,
      i % 2 === 0 ? skinLight : skinMid
    );
  }

  ctx.restore();
}

/**
 * Seamless ankle-to-foot & true 3D perspective footwear:
 * - Girl: continuous slender ankle flowing into bare arched instep inside a sculpted 3D stiletto high-heel pump!
 * - Boy: tapered trouser cuff transitioning into a sculpted 3D multi-panel designer sneaker with sole & laces!
 */
function drawSeamlessFootAndShoe(
  ctx: CanvasRenderingContext2D,
  ankle: ProjectedPoint,
  knee: ProjectedPoint,
  facingSign: number,
  yawSin: number,
  footPitch: number,
  scale: number,
  pxH: number,
  role: 'boy' | 'girl',
  pal: DancerStylePalette,
  skinLight: string,
  skinMid: string,
  skinShadow: string
) {
  const dir = facingSign >= 0 ? 1 : -1;
  const profileFactor = 0.68 + Math.min(0.32, Math.abs(yawSin) * 0.52);
  const footLen = pxH * (role === 'boy' ? 0.106 : 0.096) * scale * profileFactor;
  const dropH = pxH * (role === 'boy' ? 0.036 : 0.052) * scale;
  const kneeLean = Math.max(-0.18, Math.min(0.18, (ankle.x - knee.x) / (pxH * 0.42 + 1)));
  const pitch = kneeLean + footPitch * dir * 0.55;

  ctx.save();
  ctx.translate(ankle.x, ankle.y);
  ctx.rotate(pitch);

  if (role === 'girl') {
    const heelBackX = -footLen * 0.22 * dir;
    const toeTipX = footLen * 0.86 * dir;
    const floorY = dropH;
    const ankleR = pxH * 0.0155 * scale;

    // 1. Continuous Bare Ankle & Arched Feminine Foot Instep (no seam at ankle!)
    const footSkinGrad = ctx.createLinearGradient(0, -ankleR, toeTipX, floorY);
    footSkinGrad.addColorStop(0, skinLight);
    footSkinGrad.addColorStop(0.6, skinMid);
    footSkinGrad.addColorStop(1, skinShadow);

    ctx.beginPath();
    // Back of ankle -> heel curve
    ctx.moveTo(-ankleR * 0.95 * dir, -ankleR * 0.35);
    ctx.quadraticCurveTo(heelBackX * 0.95, floorY * 0.22, heelBackX * 0.4, floorY * 0.42);
    // High bare foot arch curving down to ball of foot
    ctx.quadraticCurveTo(footLen * 0.18 * dir, floorY * 0.45, footLen * 0.58 * dir, floorY * 0.95);
    // Pointed forefoot inside pump
    ctx.lineTo(toeTipX * 0.88, floorY * 0.86);
    // Smooth continuous front ankle tendon -> top of foot instep
    ctx.quadraticCurveTo(footLen * 0.26 * dir, floorY * 0.18, ankleR * 0.95 * dir, -ankleR * 0.35);
    ctx.closePath();
    ctx.fillStyle = footSkinGrad;
    ctx.fill();

    // 2. Sculpted 3D Stiletto Spike (tapers cleanly from heel cup to floor point)
    const spikeTopX = heelBackX * 0.88;
    const spikeTopY = floorY * 0.36;
    const spikeBotX = heelBackX * 1.06;
    const spikeGrad = ctx.createLinearGradient(spikeTopX, spikeTopY, spikeBotX, floorY);
    spikeGrad.addColorStop(0, pal.girlHeel);
    spikeGrad.addColorStop(0.55, pal.girlHeelShade);
    spikeGrad.addColorStop(1, '#d4af37');

    ctx.beginPath();
    ctx.moveTo(spikeTopX - footLen * 0.055 * dir, spikeTopY);
    ctx.lineTo(spikeTopX + footLen * 0.08 * dir, spikeTopY + dropH * 0.08);
    ctx.lineTo(spikeBotX + footLen * 0.025 * dir, floorY);
    ctx.lineTo(spikeBotX - footLen * 0.022 * dir, floorY);
    ctx.closePath();
    ctx.fillStyle = spikeGrad;
    ctx.fill();

    // 3. Sculpted 3D High-Heel Pump Body (heel cup + arched shank + pointed glossy toe box)
    const pumpGrad = ctx.createLinearGradient(heelBackX, 0, toeTipX, floorY);
    pumpGrad.addColorStop(0, pal.girlHeel);
    pumpGrad.addColorStop(0.45, pal.girlHeelLight);
    pumpGrad.addColorStop(1, pal.girlHeelShade);

    // Heel Counter Cup
    ctx.beginPath();
    ctx.moveTo(heelBackX * 1.08, floorY * 0.04);
    ctx.quadraticCurveTo(heelBackX * 1.24, floorY * 0.42, heelBackX * 0.15, floorY * 0.48);
    ctx.lineTo(footLen * 0.14 * dir, floorY * 0.48);
    ctx.quadraticCurveTo(-footLen * 0.04 * dir, floorY * 0.25, heelBackX * 1.08, floorY * 0.04);
    ctx.closePath();
    ctx.fillStyle = pumpGrad;
    ctx.fill();

    // Low-cut Pointed Toe Pump Box
    ctx.beginPath();
    ctx.moveTo(footLen * 0.38 * dir, floorY * 0.66);
    ctx.quadraticCurveTo(footLen * 0.85 * dir, floorY * 0.64, toeTipX * 1.04, floorY * 0.92);
    ctx.quadraticCurveTo(footLen * 0.72 * dir, floorY * 1.05, footLen * 0.42 * dir, floorY * 0.96);
    ctx.quadraticCurveTo(footLen * 0.46 * dir, floorY * 0.80, footLen * 0.38 * dir, floorY * 0.66);
    ctx.closePath();
    ctx.fillStyle = pumpGrad;
    ctx.fill();

    // Curved 3D Outsole Shank under the Arch
    ctx.beginPath();
    ctx.moveTo(heelBackX * 0.92, floorY * 0.42);
    ctx.bezierCurveTo(
      footLen * 0.12 * dir,
      floorY * 0.56,
      footLen * 0.24 * dir,
      floorY * 0.92,
      footLen * 0.56 * dir,
      floorY * 0.98
    );
    ctx.lineTo(toeTipX * 0.98, floorY * 0.94);
    ctx.strokeStyle = '#18181b';
    ctx.lineWidth = Math.max(1.8, dropH * 0.085);
    ctx.lineCap = 'round';
    ctx.stroke();

    // Fitted Delicate Ankle Strap curving with ankle contour (not a flat floating ring)
    ctx.beginPath();
    ctx.moveTo(-ankleR * 1.02 * dir, -ankleR * 0.08);
    ctx.quadraticCurveTo(0, ankleR * 0.22, ankleR * 1.02 * dir, -ankleR * 0.08);
    ctx.strokeStyle = pal.girlTrim;
    ctx.lineWidth = Math.max(1.5, dropH * 0.068);
    ctx.lineCap = 'round';
    ctx.stroke();

    // Specular Patent-Leather Toe Highlight
    ctx.beginPath();
    ctx.ellipse(
      footLen * 0.72 * dir,
      floorY * 0.79,
      footLen * 0.14,
      dropH * 0.045,
      0.2 * dir,
      0,
      Math.PI * 2
    );
    ctx.fillStyle = 'rgba(255, 255, 255, 0.46)';
    ctx.fill();
  } else {
    // Boy: Sculpted 3D Multi-Panel Designer Sneaker (জুতা)
    const heelX = -footLen * 0.28 * dir;
    const toeX = footLen * 0.78 * dir;
    const soleTopY = dropH * 0.64;
    const floorY = dropH;
    const ankleR = pxH * 0.022 * scale;

    // 1. Padded Sneaker Collar & Tongue overlapping cleanly beneath trouser hem
    const upperGrad = ctx.createLinearGradient(heelX, -ankleR * 0.6, toeX, soleTopY);
    upperGrad.addColorStop(0, pal.boyShoeUpper);
    upperGrad.addColorStop(0.55, pal.boyShoeUpperShade);
    upperGrad.addColorStop(1, pal.boyShoeUpper);

    ctx.beginPath();
    ctx.moveTo(heelX, soleTopY);
    ctx.quadraticCurveTo(heelX * 1.12, -ankleR * 0.42, heelX * 0.35, -ankleR * 0.48);
    // Tongue rise
    ctx.quadraticCurveTo(footLen * 0.10 * dir, -ankleR * 0.68, footLen * 0.24 * dir, -ankleR * 0.22);
    // Curved vamp -> rounded 3D toe box
    ctx.quadraticCurveTo(footLen * 0.56 * dir, dropH * 0.16, toeX, soleTopY * 0.84);
    ctx.quadraticCurveTo(toeX + footLen * 0.08 * dir, soleTopY * 0.98, toeX, soleTopY);
    ctx.closePath();
    ctx.fillStyle = upperGrad;
    ctx.fill();

    // 2. Sculpted 3D White Rubber Midsole Wall + Dark Outsole Tread
    const soleGrad = ctx.createLinearGradient(0, soleTopY, 0, floorY);
    soleGrad.addColorStop(0, pal.boyShoeSole);
    soleGrad.addColorStop(0.75, '#cbd5e1');
    soleGrad.addColorStop(1, '#475569');

    ctx.beginPath();
    ctx.moveTo(heelX, soleTopY);
    ctx.lineTo(toeX, soleTopY);
    ctx.quadraticCurveTo(toeX + footLen * 0.07 * dir, floorY * 0.96, toeX - footLen * 0.02 * dir, floorY);
    ctx.lineTo(heelX + footLen * 0.02 * dir, floorY);
    ctx.quadraticCurveTo(heelX - footLen * 0.03 * dir, floorY * 0.96, heelX, soleTopY);
    ctx.closePath();
    ctx.fillStyle = soleGrad;
    ctx.fill();

    // Outsole grip strip along floor contact
    ctx.beginPath();
    ctx.moveTo(heelX + footLen * 0.02 * dir, floorY);
    ctx.lineTo(toeX - footLen * 0.02 * dir, floorY);
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = Math.max(1.4, dropH * 0.09);
    ctx.stroke();

    // 3. Dynamic Side Accent Stripe + Crisp Toe Cap Seam
    ctx.beginPath();
    ctx.moveTo(heelX * 0.45, soleTopY * 0.36);
    ctx.quadraticCurveTo(footLen * 0.18 * dir, soleTopY * 0.58, footLen * 0.54 * dir, soleTopY * 0.82);
    ctx.strokeStyle = pal.boyShoeAccent;
    ctx.lineWidth = Math.max(1.8, dropH * 0.11);
    ctx.lineCap = 'round';
    ctx.stroke();

    // 4. 4 Crisp Angled Sneaker Laces across Vamp
    ctx.strokeStyle = '#f8fafc';
    ctx.lineWidth = Math.max(1.2, dropH * 0.075);
    for (let l = 0; l < 4; l++) {
      const lx = footLen * (0.18 + l * 0.095) * dir;
      const ly = dropH * (0.04 + l * 0.105);
      ctx.beginPath();
      ctx.moveTo(lx - footLen * 0.03 * dir, ly - dropH * 0.05);
      ctx.lineTo(lx + footLen * 0.045 * dir, ly + dropH * 0.05);
      ctx.stroke();
    }
  }

  ctx.restore();
}

function drawCinematicFaceAndHead(
  ctx: CanvasRenderingContext2D,
  role: 'boy' | 'girl',
  headPt: ProjectedPoint,
  neckPt: ProjectedPoint,
  pose: DancerSkeletonPose,
  scale: number,
  pxH: number,
  tSec: number,
  isPlaying: boolean,
  hairSim?: HairSimState
) {
  const headR = pxH * (role === 'boy' ? 0.062 : 0.059) * scale;
  const yawNorm = Math.atan2(Math.sin(pose.facingYaw), Math.cos(pose.facingYaw));
  const yawSin = Math.sin(yawNorm);
  const frontness = Math.cos(yawNorm);
  const sideShift = yawSin * headR * 0.44;
  const isGirl = role === 'girl';

  const skinHighlight = isGirl ? '#ffece0' : '#f7d5bd';
  const skinMid = isGirl ? '#f8d2ba' : '#e6b492';
  const skinShade = isGirl ? '#d9a082' : '#bd8260';

  ctx.save();
  ctx.translate(headPt.x, headPt.y);
  ctx.rotate(pose.headTilt);

  // 1. Girl's Flowing Back Hair Layer (follows skull rotation & real velocity physics)
  if (isGirl) {
    const hairBackAnchorX = -yawSin * headR * 0.34;
    const strandCount = 7;
    for (let i = 0; i < strandCount; i++) {
      const simStrand = hairSim?.strands[i];
      const normIdx = (i - 3) / 3;
      const spreadX = normIdx * headR * (0.95 - Math.abs(yawSin) * 0.25);
      const angOff = simStrand ? simStrand.angleOffset : Math.sin(tSec * 2 + i) * 0.08;
      const lift = simStrand ? simStrand.lift : 0;

      const rootX = hairBackAnchorX + spreadX * 0.72;
      const rootY = -headR * 0.48 + Math.abs(normIdx) * headR * 0.16;
      const strandLen = headR * (2.9 - Math.abs(normIdx) * 0.4 + lift * 0.28);
      const midSwing = Math.sin(angOff) * strandLen * 0.55 + normIdx * headR * (0.42 + lift * 0.4);
      const tipSwing = Math.sin(angOff * 1.25) * strandLen * 0.95 + normIdx * headR * (0.55 + lift * 0.65);

      const widthBase = headR * (0.48 - Math.abs(normIdx) * 0.06);
      const hairGrad = ctx.createLinearGradient(rootX, rootY, rootX + tipSwing, rootY + strandLen);
      hairGrad.addColorStop(0, '#140b09');
      hairGrad.addColorStop(0.45, '#2b1611');
      hairGrad.addColorStop(0.75, '#42221a');
      hairGrad.addColorStop(1, '#180c0a');

      ctx.beginPath();
      ctx.moveTo(rootX - widthBase * 0.65, rootY);
      ctx.bezierCurveTo(
        rootX + midSwing - widthBase * 0.85,
        rootY + strandLen * 0.38,
        rootX + tipSwing - widthBase * 0.45,
        rootY + strandLen * 0.78,
        rootX + tipSwing,
        rootY + strandLen
      );
      ctx.bezierCurveTo(
        rootX + tipSwing + widthBase * 0.45,
        rootY + strandLen * 0.78,
        rootX + midSwing + widthBase * 0.85,
        rootY + strandLen * 0.38,
        rootX + widthBase * 0.65,
        rootY
      );
      ctx.closePath();
      ctx.fillStyle = hairGrad;
      ctx.fill();

      if (i % 2 === 1) {
        ctx.beginPath();
        ctx.moveTo(rootX + midSwing * 0.35, rootY + strandLen * 0.22);
        ctx.quadraticCurveTo(
          rootX + midSwing * 0.82,
          rootY + strandLen * 0.48,
          rootX + tipSwing * 0.72,
          rootY + strandLen * 0.68
        );
        ctx.strokeStyle = 'rgba(255, 224, 198, 0.16)';
        ctx.lineWidth = Math.max(1.4, headR * 0.09);
        ctx.lineCap = 'round';
        ctx.stroke();
      }
    }
  }

  // 2. Subtle Under-Chin Neck Shadow (smooth blend with continuous neck column)
  const neckDx = (neckPt.x - headPt.x) * 0.15;
  const neckGrad = ctx.createRadialGradient(neckDx, headR * 0.92, 1, neckDx, headR * 0.92, headR * 0.45);
  neckGrad.addColorStop(0, skinShade);
  neckGrad.addColorStop(1, 'rgba(217, 160, 130, 0)');
  ctx.fillStyle = neckGrad;
  ctx.beginPath();
  ctx.ellipse(neckDx, headR * 0.92, headR * 0.45, headR * 0.24, 0, 0, Math.PI * 2);
  ctx.fill();

  // 3. Depth-Sorted Ears
  for (const earSide of [-1, 1]) {
    const earVis = earSide * yawSin < 0.35 ? 1 - Math.max(0, earSide * yawSin) * 1.4 : 0;
    if (earVis <= 0.08) continue;
    const earX = earSide * headR * (0.91 - Math.abs(yawSin) * 0.12) + sideShift * 0.25;
    const earY = headR * 0.08;
    ctx.save();
    ctx.globalAlpha *= Math.min(1, earVis);
    ctx.beginPath();
    ctx.ellipse(earX, earY, headR * 0.14, headR * 0.22, earSide * 0.18, 0, Math.PI * 2);
    ctx.fillStyle = skinMid;
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(earX - earSide * headR * 0.02, earY, headR * 0.07, headR * 0.12, earSide * 0.15, 0, Math.PI * 2);
    ctx.fillStyle = skinShade;
    ctx.fill();
    if (isGirl) {
      ctx.beginPath();
      ctx.arc(earX, earY + headR * 0.25, headR * 0.055, 0, Math.PI * 2);
      ctx.fillStyle = '#fbbf24';
      ctx.fill();
    }
    ctx.restore();
  }

  // 4. Anatomical Sculpted CGI Head & Jawline Contour
  const craniumW = headR * (isGirl ? 0.89 : 0.93) * (1 - Math.abs(yawSin) * 0.08);
  const cheekW = headR * (isGirl ? 0.86 : 0.91);
  const jawW = headR * (isGirl ? 0.56 : 0.68);
  const chinW = headR * (isGirl ? 0.24 : 0.36);
  const topY = -headR * 1.06;
  const templeY = -headR * 0.42;
  const cheekY = headR * 0.14;
  const jawY = headR * 0.66;
  const chinY = headR * (isGirl ? 1.08 : 1.12);

  const leftScale = 1 - Math.max(0, -yawSin) * 0.26;
  const rightScale = 1 - Math.max(0, yawSin) * 0.26;
  const chinShift = yawSin * headR * 0.22;

  ctx.beginPath();
  ctx.moveTo(0, topY);
  ctx.bezierCurveTo(
    craniumW * 0.68 * rightScale,
    topY,
    craniumW * rightScale,
    templeY - headR * 0.28,
    craniumW * rightScale,
    templeY
  );
  ctx.bezierCurveTo(
    cheekW * rightScale,
    cheekY - headR * 0.18,
    cheekW * 0.94 * rightScale,
    cheekY + headR * 0.2,
    jawW * rightScale + chinShift * 0.4,
    jawY
  );
  ctx.quadraticCurveTo(
    chinW * rightScale + chinShift * 0.8,
    chinY - headR * 0.04,
    chinShift,
    chinY
  );
  ctx.quadraticCurveTo(
    -chinW * leftScale + chinShift * 0.8,
    chinY - headR * 0.04,
    -jawW * leftScale + chinShift * 0.4,
    jawY
  );
  ctx.bezierCurveTo(
    -cheekW * 0.94 * leftScale,
    cheekY + headR * 0.2,
    -cheekW * leftScale,
    cheekY - headR * 0.18,
    -craniumW * leftScale,
    templeY
  );
  ctx.bezierCurveTo(
    -craniumW * leftScale,
    templeY - headR * 0.28,
    -craniumW * 0.68 * leftScale,
    topY,
    0,
    topY
  );
  ctx.closePath();

  const faceGrad = ctx.createRadialGradient(
    -headR * 0.22 + sideShift * 0.45,
    -headR * 0.28,
    headR * 0.1,
    sideShift * 0.15,
    headR * 0.12,
    headR * 1.28
  );
  faceGrad.addColorStop(0, skinHighlight);
  faceGrad.addColorStop(0.58, skinMid);
  faceGrad.addColorStop(1, skinShade);
  ctx.fillStyle = faceGrad;
  ctx.fill();
  ctx.strokeStyle = 'rgba(138, 82, 58, 0.24)';
  ctx.lineWidth = Math.max(1.1, headR * 0.045);
  ctx.stroke();

  // 5. Realistic Facial Features
  if (frontness > -0.22) {
    const featAlpha = Math.max(0, Math.min(1, (frontness + 0.22) * 1.25));
    ctx.save();
    ctx.globalAlpha *= featAlpha;

    const eyeY = -headR * 0.04 + pose.headNod * headR * 0.45;
    const eyeSep = headR * 0.37 * Math.max(0.42, Math.abs(frontness));
    const blinkCycle = (tSec * 0.85 + (isGirl ? 1.7 : 0.3)) % 3.8;
    const isBlinking = blinkCycle > 3.66;

    for (const s of [-1, 1]) {
      const bx = sideShift + s * eyeSep * 1.18;
      const by = eyeY + headR * 0.31;
      const blushGrad = ctx.createRadialGradient(bx, by, 0, bx, by, headR * 0.24);
      blushGrad.addColorStop(0, isGirl ? 'rgba(244, 63, 94, 0.22)' : 'rgba(217, 119, 6, 0.11)');
      blushGrad.addColorStop(1, 'rgba(244, 63, 94, 0)');
      ctx.fillStyle = blushGrad;
      ctx.beginPath();
      ctx.ellipse(bx, by, headR * 0.24, headR * 0.14, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    for (const sideIdx of [-1, 1]) {
      const ex = sideShift + sideIdx * eyeSep;
      const perspEye = sideIdx * yawSin > 0 ? Math.max(0.65, 1 - Math.abs(yawSin) * 0.32) : 1;
      const ew = headR * 0.165 * perspEye;
      const eh = headR * (isGirl ? 0.115 : 0.095);

      ctx.beginPath();
      ctx.strokeStyle = isGirl ? '#2b1611' : '#1c1412';
      ctx.lineWidth = Math.max(1.4, headR * (isGirl ? 0.062 : 0.088));
      ctx.lineCap = 'round';
      ctx.moveTo(ex - ew * 1.05, eyeY - headR * 0.22);
      ctx.quadraticCurveTo(
        ex + sideIdx * ew * 0.1,
        eyeY - headR * (isGirl ? 0.33 : 0.29),
        ex + ew * 1.05,
        eyeY - headR * (isGirl ? 0.23 : 0.22)
      );
      ctx.stroke();

      if (isBlinking) {
        ctx.beginPath();
        ctx.strokeStyle = '#1b110d';
        ctx.lineWidth = Math.max(1.3, headR * 0.06);
        ctx.moveTo(ex - ew, eyeY);
        ctx.quadraticCurveTo(ex, eyeY + headR * 0.05, ex + ew, eyeY);
        ctx.stroke();
      } else {
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(ex - ew, eyeY + headR * 0.01);
        ctx.quadraticCurveTo(ex, eyeY - eh * 1.25, ex + ew, eyeY + headR * 0.01);
        ctx.quadraticCurveTo(ex, eyeY + eh * 1.05, ex - ew, eyeY + headR * 0.01);
        ctx.closePath();
        ctx.fillStyle = '#fdfdfd';
        ctx.fill();
        ctx.clip();

        const irisR = headR * (isGirl ? 0.096 : 0.088);
        const irisX = ex + yawSin * headR * 0.035;
        const irisGrad = ctx.createRadialGradient(
          irisX,
          eyeY + irisR * 0.2,
          irisR * 0.15,
          irisX,
          eyeY,
          irisR
        );
        if (isGirl) {
          irisGrad.addColorStop(0, '#b45309');
          irisGrad.addColorStop(0.55, '#065f46');
          irisGrad.addColorStop(1, '#022c22');
        } else {
          irisGrad.addColorStop(0, '#3b82f6');
          irisGrad.addColorStop(0.55, '#1e3a8a');
          irisGrad.addColorStop(1, '#0f172a');
        }
        ctx.beginPath();
        ctx.arc(irisX, eyeY, irisR, 0, Math.PI * 2);
        ctx.fillStyle = irisGrad;
        ctx.fill();

        ctx.beginPath();
        ctx.arc(irisX, eyeY, irisR * 0.46, 0, Math.PI * 2);
        ctx.fillStyle = '#09090b';
        ctx.fill();

        ctx.fillStyle = 'rgba(20, 12, 10, 0.22)';
        ctx.fillRect(ex - ew, eyeY - eh * 1.25, ew * 2, eh * 0.48);

        ctx.beginPath();
        ctx.arc(irisX - irisR * 0.34, eyeY - irisR * 0.34, irisR * 0.28, 0, Math.PI * 2);
        ctx.arc(irisX + irisR * 0.32, eyeY + irisR * 0.28, irisR * 0.13, 0, Math.PI * 2);
        ctx.fillStyle = '#ffffff';
        ctx.fill();
        ctx.restore();

        ctx.beginPath();
        ctx.strokeStyle = '#120a08';
        ctx.lineWidth = Math.max(1.5, headR * (isGirl ? 0.075 : 0.062));
        ctx.moveTo(ex - ew * 1.04, eyeY + headR * 0.01);
        ctx.quadraticCurveTo(ex, eyeY - eh * 1.26, ex + ew * 1.08, eyeY - headR * (isGirl ? 0.03 : 0.0));
        ctx.stroke();

        ctx.beginPath();
        ctx.strokeStyle = 'rgba(130, 74, 52, 0.38)';
        ctx.lineWidth = Math.max(0.8, headR * 0.025);
        ctx.moveTo(ex - ew * 0.78, eyeY - eh * 1.35);
        ctx.quadraticCurveTo(ex, eyeY - eh * 1.65, ex + ew * 0.78, eyeY - eh * 1.32);
        ctx.stroke();
      }
    }

    const noseX = sideShift * 1.15;
    const noseTipY = eyeY + headR * 0.30;
    ctx.beginPath();
    ctx.moveTo(noseX - yawSin * headR * 0.04, eyeY + headR * 0.02);
    ctx.lineTo(noseX, noseTipY - headR * 0.03);
    ctx.strokeStyle = 'rgba(255, 250, 244, 0.48)';
    ctx.lineWidth = Math.max(1.2, headR * 0.055);
    ctx.lineCap = 'round';
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(noseX - headR * 0.07, noseTipY + headR * 0.02);
    ctx.quadraticCurveTo(noseX, noseTipY + headR * 0.07, noseX + headR * 0.07, noseTipY + headR * 0.02);
    ctx.strokeStyle = 'rgba(135, 76, 52, 0.52)';
    ctx.lineWidth = Math.max(1.1, headR * 0.042);
    ctx.stroke();

    const mouthX = sideShift * 0.96;
    const mouthY = eyeY + headR * 0.54;
    const mouthW = headR * ((isGirl ? 0.23 : 0.25) + pose.smileIntensity * 0.09);
    const openDepth = headR * (0.04 + pose.smileIntensity * 0.085);

    ctx.beginPath();
    ctx.moveTo(mouthX - mouthW, mouthY);
    ctx.quadraticCurveTo(mouthX - mouthW * 0.38, mouthY - headR * 0.075, mouthX, mouthY - headR * 0.035);
    ctx.quadraticCurveTo(mouthX + mouthW * 0.38, mouthY - headR * 0.075, mouthX + mouthW, mouthY);
    ctx.quadraticCurveTo(mouthX, mouthY + openDepth * 0.45, mouthX - mouthW, mouthY);
    ctx.closePath();
    ctx.fillStyle = isGirl ? '#be123c' : '#a85748';
    ctx.fill();

    if (pose.smileIntensity > 0.25) {
      ctx.beginPath();
      ctx.moveTo(mouthX - mouthW * 0.85, mouthY + openDepth * 0.22);
      ctx.quadraticCurveTo(mouthX, mouthY + openDepth * 0.95, mouthX + mouthW * 0.85, mouthY + openDepth * 0.22);
      ctx.closePath();
      ctx.fillStyle = '#fff5f5';
      ctx.fill();
    }

    ctx.beginPath();
    ctx.moveTo(mouthX - mouthW * 0.92, mouthY + openDepth * 0.15);
    ctx.quadraticCurveTo(mouthX, mouthY + openDepth * 1.48, mouthX + mouthW * 0.92, mouthY + openDepth * 0.15);
    ctx.quadraticCurveTo(mouthX, mouthY + openDepth * 0.85, mouthX - mouthW * 0.92, mouthY + openDepth * 0.15);
    ctx.closePath();
    ctx.fillStyle = isGirl ? '#f43f5e' : '#c27162';
    ctx.fill();

    if (isGirl) {
      ctx.beginPath();
      ctx.ellipse(mouthX, mouthY + openDepth * 0.92, mouthW * 0.32, headR * 0.024, 0, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 240, 245, 0.52)';
      ctx.fill();
    }

    ctx.restore();
  }

  // 6. Crown & Bangs Anchored Tightly to Rotating Skull
  const crownCenterX = -yawSin * headR * 0.14;
  if (!isGirl) {
    const spikeBounce = hairSim ? hairSim.spikeBounce * headR : isPlaying ? Math.sin(tSec * 7.5) * headR * 0.08 : 0;
    const hairGrad = ctx.createLinearGradient(0, -headR * 1.68, 0, -headR * 0.2);
    hairGrad.addColorStop(0, '#3f2820');
    hairGrad.addColorStop(0.55, '#1e1411');
    hairGrad.addColorStop(1, '#0f0a08');

    ctx.beginPath();
    const templeL = -craniumW * leftScale * 1.04;
    const templeR = craniumW * rightScale * 1.04;
    ctx.moveTo(templeL, -headR * 0.16);
    ctx.lineTo(templeL - headR * 0.14, -headR * 0.78 + spikeBounce * 0.5);
    ctx.lineTo(crownCenterX - headR * 0.76, -headR * 1.32 - spikeBounce);
    ctx.lineTo(crownCenterX - headR * 0.36, -headR * 1.12);
    ctx.lineTo(crownCenterX - headR * 0.18, -headR * 1.62 - spikeBounce * 1.2);
    ctx.lineTo(crownCenterX + headR * 0.14, -headR * 1.22);
    ctx.lineTo(crownCenterX + headR * 0.42, -headR * 1.58 - spikeBounce * 1.1);
    ctx.lineTo(crownCenterX + headR * 0.68, -headR * 1.14);
    ctx.lineTo(crownCenterX + headR * 0.96, -headR * 1.28 - spikeBounce * 0.7);
    ctx.lineTo(templeR + headR * 0.12, -headR * 0.72 + spikeBounce * 0.5);
    ctx.lineTo(templeR, -headR * 0.16);
    if (frontness > -0.1) {
      ctx.quadraticCurveTo(
        sideShift + headR * 0.35,
        -headR * 0.72,
        sideShift - headR * 0.12,
        -headR * 0.52 + spikeBounce * 0.3
      );
      ctx.quadraticCurveTo(
        sideShift - headR * 0.45,
        -headR * 0.72,
        templeL,
        -headR * 0.16
      );
    } else {
      ctx.quadraticCurveTo(crownCenterX, -headR * 0.25, templeL, -headR * 0.16);
    }
    ctx.closePath();
    ctx.fillStyle = hairGrad;
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(crownCenterX - headR * 0.35, -headR * 1.05);
    ctx.quadraticCurveTo(crownCenterX, -headR * 1.24, crownCenterX + headR * 0.4, -headR * 1.05);
    ctx.strokeStyle = 'rgba(255, 224, 200, 0.16)';
    ctx.lineWidth = Math.max(1.5, headR * 0.08);
    ctx.lineCap = 'round';
    ctx.stroke();
  } else {
    const hairCrownGrad = ctx.createLinearGradient(0, -headR * 1.32, 0, headR * 0.2);
    hairCrownGrad.addColorStop(0, '#140b09');
    hairCrownGrad.addColorStop(0.55, '#2b1611');
    hairCrownGrad.addColorStop(1, '#1a0d0a');

    const templeL = -craniumW * leftScale * 1.06;
    const templeR = craniumW * rightScale * 1.06;

    ctx.beginPath();
    ctx.moveTo(templeL, headR * 0.08);
    ctx.bezierCurveTo(
      templeL - headR * 0.12,
      -headR * 0.95,
      crownCenterX - headR * 0.48,
      -headR * 1.34,
      crownCenterX,
      -headR * 1.28
    );
    ctx.bezierCurveTo(
      crownCenterX + headR * 0.48,
      -headR * 1.34,
      templeR + headR * 0.12,
      -headR * 0.95,
      templeR,
      headR * 0.08
    );

    if (frontness > -0.1) {
      const partX = sideShift - headR * 0.12;
      ctx.quadraticCurveTo(templeR * 0.72, -headR * 0.62, partX, -headR * 0.68);
      ctx.quadraticCurveTo(templeL * 0.72, -headR * 0.62, templeL, headR * 0.08);
    } else {
      ctx.quadraticCurveTo(crownCenterX, headR * 0.6, templeL, headR * 0.08);
    }
    ctx.closePath();
    ctx.fillStyle = hairCrownGrad;
    ctx.fill();

    const lockSway = hairSim ? hairSim.strands[0].angleOffset * headR * 0.45 : 0;
    for (const s of [-1, 1]) {
      const lockVis = s * yawSin < 0.55 ? 1 : 0.45;
      ctx.save();
      ctx.globalAlpha *= lockVis;
      const startX = s === -1 ? templeL : templeR;
      ctx.beginPath();
      ctx.moveTo(startX, -headR * 0.25);
      ctx.quadraticCurveTo(
        startX + s * headR * 0.14 + lockSway * 0.5,
        headR * 0.52,
        startX - s * headR * 0.12 + lockSway,
        headR * 1.38
      );
      ctx.quadraticCurveTo(
        startX - s * headR * 0.24 + lockSway * 0.6,
        headR * 0.55,
        startX - s * headR * 0.08,
        -headR * 0.18
      );
      ctx.closePath();
      ctx.fillStyle = '#24120e';
      ctx.fill();
      ctx.restore();
    }

    ctx.beginPath();
    ctx.ellipse(crownCenterX, -headR * 0.92, headR * 0.48, headR * 0.12, yawSin * 0.2, Math.PI * 1.1, Math.PI * 1.9);
    ctx.strokeStyle = 'rgba(255, 224, 200, 0.22)';
    ctx.lineWidth = Math.max(1.8, headR * 0.09);
    ctx.lineCap = 'round';
    ctx.stroke();
  }

  ctx.restore();
}

interface ProjectedRig {
  pelvis: ProjectedPoint;
  chest: ProjectedPoint;
  neck: ProjectedPoint;
  head: ProjectedPoint;
  shoulderL: ProjectedPoint;
  elbowL: ProjectedPoint;
  wristL: ProjectedPoint;
  shoulderR: ProjectedPoint;
  elbowR: ProjectedPoint;
  wristR: ProjectedPoint;
  hipL: ProjectedPoint;
  kneeL: ProjectedPoint;
  ankleL: ProjectedPoint;
  hipR: ProjectedPoint;
  kneeR: ProjectedPoint;
  ankleR: ProjectedPoint;
}

function projectRig(
  pose: DancerSkeletonPose,
  offset: Vec3,
  cam: DanceCameraState,
  canvasW: number,
  canvasH: number,
  pxH: number
): ProjectedRig {
  const p = (v: Vec3) => projectStagePoint(addOffset(v, offset), cam, canvasW, canvasH, pxH);
  return {
    pelvis: p(pose.pelvis),
    chest: p(pose.chest),
    neck: p(pose.neck),
    head: p(pose.head),
    shoulderL: p(pose.shoulderL),
    elbowL: p(pose.elbowL),
    wristL: p(pose.wristL),
    shoulderR: p(pose.shoulderR),
    elbowR: p(pose.elbowR),
    wristR: p(pose.wristR),
    hipL: p(pose.hipL),
    kneeL: p(pose.kneeL),
    ankleL: p(pose.ankleL),
    hipR: p(pose.hipR),
    kneeR: p(pose.kneeR),
    ankleR: p(pose.ankleR),
  };
}

export function drawDancerCharacter(
  ctx: CanvasRenderingContext2D,
  role: 'boy' | 'girl',
  pose: DancerSkeletonPose,
  offset: Vec3,
  cam: DanceCameraState,
  style: DanceStyle,
  canvasW: number,
  canvasH: number,
  baseCharHeightPx: number,
  tSec: number,
  isPlaying: boolean,
  hairSim?: HairSimState
) {
  const pal = STYLE_PALETTES[style];
  const rig = projectRig(pose, offset, cam, canvasW, canvasH, baseCharHeightPx);
  const isGirl = role === 'girl';

  const skinLight = isGirl ? '#ffece0' : '#f7d5bd';
  const skinMid = isGirl ? '#f8d2ba' : '#e6b492';
  const skinShadow = isGirl ? '#d9a082' : '#bd8260';

  const yawNorm = Math.atan2(Math.sin(pose.facingYaw), Math.cos(pose.facingYaw));
  const yawSin = Math.sin(yawNorm);
  const facingRightSign = yawSin >= -0.05 ? 1 : -1;

  type DrawLayer = { z: number; draw: () => void };
  const layers: DrawLayer[] = [];
  const avgZ = (...pts: ProjectedPoint[]) => pts.reduce((s, a) => s + a.z, 0) / pts.length;

  // 1. Continuous Neck (flows from collarbone/chest into jawline seamlessly)
  layers.push({
    z: avgZ(rig.chest, rig.neck) - 0.012,
    draw: () => {
      const s = rig.neck.scale;
      drawSmoothSingleLimb(
        ctx,
        rig.chest,
        rig.neck,
        baseCharHeightPx * (isGirl ? 0.025 : 0.032) * s,
        baseCharHeightPx * (isGirl ? 0.019 : 0.025) * s,
        skinLight,
        skinMid,
        skinShadow
      );
    },
  });

  // 2. Continuous Seamless Legs (Hip -> Knee -> Ankle -> Foot/Shoe in ONE smooth organic pass)
  const addLeg = (
    hip: ProjectedPoint,
    knee: ProjectedPoint,
    ankle: ProjectedPoint,
    sideSign: number,
    footPitch: number
  ) => {
    const legZ = avgZ(hip, knee, ankle);
    layers.push({
      z: legZ,
      draw: () => {
        const sH = hip.scale;
        const sK = knee.scale;
        const sA = ankle.scale;
        const footDir = facingRightSign * (Math.abs(yawSin) > 0.35 ? 1 : sideSign * 0.45);

        if (!isGirl) {
          drawSeamlessLimb(
            ctx,
            hip,
            knee,
            ankle,
            baseCharHeightPx * 0.047 * sH,
            baseCharHeightPx * 0.033 * sK,
            baseCharHeightPx * 0.023 * sA,
            0.04,
            0.02,
            pal.boyPantsLight,
            pal.boyPants,
            pal.boyPantsShade,
            true,
            false
          );
        } else {
          // Girl: ONE continuous smooth bare leg (full thigh -> slender knee -> sculpted calf -> narrow ankle)
          drawSeamlessLimb(
            ctx,
            hip,
            knee,
            ankle,
            baseCharHeightPx * 0.043 * sH,
            baseCharHeightPx * 0.024 * sK,
            baseCharHeightPx * 0.0155 * sA,
            0.07,
            0.13,
            skinLight,
            skinMid,
            skinShadow,
            true,
            false
          );
        }

        drawSeamlessFootAndShoe(
          ctx,
          ankle,
          knee,
          footDir,
          yawSin,
          footPitch,
          sA,
          baseCharHeightPx,
          role,
          pal,
          skinLight,
          skinMid,
          skinShadow
        );
      },
    });
  };
  addLeg(rig.hipL, rig.kneeL, rig.ankleL, -1, pose.footPitchL);
  addLeg(rig.hipR, rig.kneeR, rig.ankleR, 1, pose.footPitchR);

  // 3. Seamless Organic Torso, Waist & Outfit (ZERO floating belts or lid-like shapes!)
  const torsoZ = avgZ(rig.pelvis, rig.chest);
  layers.push({
    z: torsoZ,
    draw: () => {
      const sP = rig.pelvis.scale;
      const sC = rig.chest.scale;
      const foreshorten = Math.max(0.56, Math.abs(Math.cos(yawNorm)) * 0.44 + 0.56);

      if (!isGirl) {
        const hipHalf = baseCharHeightPx * 0.076 * sP * foreshorten;
        const shHalf = baseCharHeightPx * 0.114 * sC * foreshorten;
        const topY = rig.chest.y - baseCharHeightPx * 0.032 * sC;
        const botY = rig.pelvis.y + baseCharHeightPx * 0.022 * sP;

        // Crisp inner tee
        ctx.beginPath();
        ctx.moveTo(rig.pelvis.x - hipHalf * 0.92, botY);
        ctx.lineTo(rig.chest.x - shHalf * 0.92, topY);
        ctx.lineTo(rig.chest.x + shHalf * 0.92, topY);
        ctx.lineTo(rig.pelvis.x + hipHalf * 0.92, botY);
        ctx.closePath();
        ctx.fillStyle = pal.boyShirt;
        ctx.fill();

        const frontFace = Math.cos(yawNorm);
        const jacketGrad = ctx.createLinearGradient(
          rig.chest.x - shHalf,
          topY,
          rig.pelvis.x + hipHalf,
          botY
        );
        jacketGrad.addColorStop(0, pal.boyJacketLight);
        jacketGrad.addColorStop(0.55, pal.boyJacket);
        jacketGrad.addColorStop(1, pal.boyJacketShade);

        // Smooth shoulder-to-neck yoke (seamless connection to collar & sleeves)
        ctx.beginPath();
        ctx.moveTo(rig.shoulderL.x, rig.shoulderL.y - baseCharHeightPx * 0.026 * sC);
        ctx.quadraticCurveTo(rig.chest.x, topY - baseCharHeightPx * 0.018 * sC, rig.shoulderR.x, rig.shoulderR.y - baseCharHeightPx * 0.026 * sC);
        ctx.lineTo(rig.shoulderR.x, rig.shoulderR.y + baseCharHeightPx * 0.04 * sC);
        ctx.lineTo(rig.shoulderL.x, rig.shoulderL.y + baseCharHeightPx * 0.04 * sC);
        ctx.closePath();
        ctx.fillStyle = jacketGrad;
        ctx.fill();

        if (frontFace > -0.15) {
          for (const s of [-1, 1]) {
            const shPt = s === -1 ? rig.shoulderL : rig.shoulderR;
            ctx.beginPath();
            ctx.moveTo(shPt.x, shPt.y - baseCharHeightPx * 0.022 * sC);
            ctx.lineTo(rig.chest.x + s * shHalf * 0.24, topY + baseCharHeightPx * 0.015 * sC);
            ctx.lineTo(rig.pelvis.x + s * hipHalf * 0.2, botY);
            ctx.lineTo(rig.pelvis.x + s * hipHalf * 1.04, botY);
            ctx.closePath();
            ctx.fillStyle = jacketGrad;
            ctx.fill();

            ctx.beginPath();
            ctx.moveTo(rig.chest.x + s * shHalf * 0.25, topY + baseCharHeightPx * 0.012 * sC);
            ctx.lineTo(rig.chest.x + s * shHalf * 0.43, topY + baseCharHeightPx * 0.11 * sC);
            ctx.lineTo(rig.pelvis.x + s * hipHalf * 0.2, botY);
            ctx.closePath();
            ctx.fillStyle = pal.boyJacketLapel;
            ctx.fill();
          }
        } else {
          ctx.beginPath();
          ctx.moveTo(rig.shoulderL.x, rig.shoulderL.y - baseCharHeightPx * 0.022 * sC);
          ctx.lineTo(rig.shoulderR.x, rig.shoulderR.y - baseCharHeightPx * 0.022 * sC);
          ctx.lineTo(rig.pelvis.x + hipHalf * 1.04, botY);
          ctx.lineTo(rig.pelvis.x - hipHalf * 1.04, botY);
          ctx.closePath();
          ctx.fillStyle = jacketGrad;
          ctx.fill();
        }
      } else {
        // Girl: Continuous Organic Hourglass Silhouette (Shoulders -> Bust -> Smooth Bare Waist -> Curvy Hips/Thighs)
        const shHalf = baseCharHeightPx * 0.072 * sC * foreshorten;
        const bustHalf = baseCharHeightPx * 0.078 * sC * foreshorten;
        const waistHalf = baseCharHeightPx * 0.044 * sP * foreshorten;
        const hipHalf = baseCharHeightPx * 0.088 * sP * foreshorten;

        const chestTopY = rig.chest.y - baseCharHeightPx * 0.026 * sC;
        const bustY = rig.chest.y + (rig.pelvis.y - rig.chest.y) * 0.24;
        const topBottomY = rig.chest.y + (rig.pelvis.y - rig.chest.y) * 0.45;
        const waistX = rig.chest.x * 0.38 + rig.pelvis.x * 0.62;
        const waistY = rig.chest.y * 0.38 + rig.pelvis.y * 0.62;
        const skirtTopY = waistY + baseCharHeightPx * 0.018 * sP;
        const pelvisBottomY = rig.pelvis.y + baseCharHeightPx * 0.055 * sP;

        // 3a. ONE continuous hourglass skin body from collarbone to pelvis (no choppy slices!)
        const skinBodyGrad = ctx.createLinearGradient(
          waistX - hipHalf,
          chestTopY,
          waistX + hipHalf,
          pelvisBottomY
        );
        skinBodyGrad.addColorStop(0, skinLight);
        skinBodyGrad.addColorStop(0.55, skinMid);
        skinBodyGrad.addColorStop(1, skinShadow);

        ctx.beginPath();
        ctx.moveTo(rig.chest.x - shHalf * 0.85, chestTopY);
        ctx.lineTo(rig.chest.x + shHalf * 0.85, chestTopY);
        ctx.bezierCurveTo(
          rig.chest.x + bustHalf * 1.05,
          bustY,
          waistX + waistHalf * 0.96,
          waistY - baseCharHeightPx * 0.02 * sP,
          waistX + waistHalf,
          waistY
        );
        ctx.bezierCurveTo(
          waistX + waistHalf * 1.08,
          waistY + baseCharHeightPx * 0.03 * sP,
          rig.pelvis.x + hipHalf * 0.98,
          rig.pelvis.y - baseCharHeightPx * 0.02 * sP,
          rig.pelvis.x + hipHalf * 0.92,
          pelvisBottomY
        );
        ctx.lineTo(rig.pelvis.x - hipHalf * 0.92, pelvisBottomY);
        ctx.bezierCurveTo(
          rig.pelvis.x - hipHalf * 0.98,
          rig.pelvis.y - baseCharHeightPx * 0.02 * sP,
          waistX - waistHalf * 1.08,
          waistY + baseCharHeightPx * 0.03 * sP,
          waistX - waistHalf,
          waistY
        );
        ctx.bezierCurveTo(
          waistX - waistHalf * 0.96,
          waistY - baseCharHeightPx * 0.02 * sP,
          rig.chest.x - bustHalf * 1.05,
          bustY,
          rig.chest.x - shHalf * 0.85,
          chestTopY
        );
        ctx.closePath();
        ctx.fillStyle = skinBodyGrad;
        ctx.fill();

        // Subtle anatomical navel & waist contour shading on bare midriff
        ctx.beginPath();
        ctx.arc(waistX, waistY + baseCharHeightPx * 0.008 * sP, Math.max(1, baseCharHeightPx * 0.004 * sP), 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(155, 92, 68, 0.35)';
        ctx.fill();

        // 3b. Sculpted Fitted Crop Top (follows bust contour seamlessly)
        const topGrad = ctx.createLinearGradient(
          rig.chest.x - bustHalf,
          chestTopY,
          rig.chest.x + bustHalf,
          topBottomY
        );
        topGrad.addColorStop(0, pal.girlTopLight);
        topGrad.addColorStop(0.55, pal.girlTop);
        topGrad.addColorStop(1, pal.girlTopShade);

        ctx.beginPath();
        ctx.moveTo(rig.chest.x - shHalf * 0.88, chestTopY + baseCharHeightPx * 0.004 * sC);
        ctx.quadraticCurveTo(rig.chest.x, chestTopY + baseCharHeightPx * 0.038 * sC, rig.chest.x + shHalf * 0.88, chestTopY + baseCharHeightPx * 0.004 * sC);
        ctx.bezierCurveTo(
          rig.chest.x + bustHalf * 1.06,
          bustY,
          rig.chest.x + bustHalf * 0.88,
          topBottomY - baseCharHeightPx * 0.01 * sC,
          waistX + waistHalf * 1.18,
          topBottomY
        );
        ctx.quadraticCurveTo(
          rig.chest.x,
          topBottomY + baseCharHeightPx * 0.016 * sC,
          waistX - waistHalf * 1.18,
          topBottomY
        );
        ctx.bezierCurveTo(
          rig.chest.x - bustHalf * 0.88,
          topBottomY - baseCharHeightPx * 0.01 * sC,
          rig.chest.x - bustHalf * 1.06,
          bustY,
          rig.chest.x - shHalf * 0.88,
          chestTopY + baseCharHeightPx * 0.004 * sC
        );
        ctx.closePath();
        ctx.fillStyle = topGrad;
        ctx.fill();

        // Delicate off-shoulder / halter straps linking cleanly to shoulders
        ctx.strokeStyle = pal.girlTop;
        ctx.lineWidth = Math.max(2, baseCharHeightPx * 0.012 * sC);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(rig.chest.x - shHalf * 0.72, chestTopY + baseCharHeightPx * 0.015 * sC);
        ctx.lineTo(rig.shoulderL.x + baseCharHeightPx * 0.012 * sC, rig.shoulderL.y);
        ctx.moveTo(rig.chest.x + shHalf * 0.72, chestTopY + baseCharHeightPx * 0.015 * sC);
        ctx.lineTo(rig.shoulderR.x - baseCharHeightPx * 0.012 * sC, rig.shoulderR.y);
        ctx.stroke();

        // 3c. Chic High-Waisted Draped Mini Skirt (smooth fabric drape, ZERO flat "ঢাকনা" belt or floating ellipse!)
        const spinFlare = pose.skirtSpinEnergy * baseCharHeightPx * 0.048 * sP;
        const skirtBotY = rig.pelvis.y + baseCharHeightPx * 0.138 * sP;
        const skirtHemHalf = hipHalf * 1.24 + spinFlare;
        const waistSpan = waistHalf * 1.14;

        const skirtGrad = ctx.createLinearGradient(
          rig.pelvis.x - skirtHemHalf,
          skirtTopY,
          rig.pelvis.x + skirtHemHalf,
          skirtBotY
        );
        skirtGrad.addColorStop(0, pal.girlSkirtLight);
        skirtGrad.addColorStop(0.55, pal.girlSkirt);
        skirtGrad.addColorStop(1, pal.girlSkirtShade);

        const pleatWave = Math.sin(tSec * 6.5) * baseCharHeightPx * 0.006 * sP * (0.2 + pose.skirtSpinEnergy);
        ctx.beginPath();
        ctx.moveTo(waistX - waistSpan, skirtTopY);
        ctx.quadraticCurveTo(waistX, skirtTopY + baseCharHeightPx * 0.012 * sP, waistX + waistSpan, skirtTopY);
        ctx.bezierCurveTo(
          rig.pelvis.x + hipHalf * 1.05 + spinFlare * 0.45,
          rig.pelvis.y + baseCharHeightPx * 0.02 * sP,
          rig.pelvis.x + skirtHemHalf * 0.96,
          skirtBotY - baseCharHeightPx * 0.03 * sP,
          rig.pelvis.x + skirtHemHalf,
          skirtBotY
        );
        // Natural gentle draped scallop folds along bottom edge (no detached saucer!)
        ctx.bezierCurveTo(
          rig.pelvis.x + skirtHemHalf * 0.55,
          skirtBotY + baseCharHeightPx * 0.018 * sP + pleatWave,
          rig.pelvis.x + skirtHemHalf * 0.15,
          skirtBotY - baseCharHeightPx * 0.006 * sP,
          rig.pelvis.x,
          skirtBotY + baseCharHeightPx * 0.016 * sP
        );
        ctx.bezierCurveTo(
          rig.pelvis.x - skirtHemHalf * 0.15,
          skirtBotY - baseCharHeightPx * 0.006 * sP,
          rig.pelvis.x - skirtHemHalf * 0.55,
          skirtBotY + baseCharHeightPx * 0.018 * sP - pleatWave,
          rig.pelvis.x - skirtHemHalf,
          skirtBotY
        );
        ctx.bezierCurveTo(
          rig.pelvis.x - skirtHemHalf * 0.96,
          skirtBotY - baseCharHeightPx * 0.03 * sP,
          rig.pelvis.x - hipHalf * 1.05 - spinFlare * 0.45,
          rig.pelvis.y + baseCharHeightPx * 0.02 * sP,
          waistX - waistSpan,
          skirtTopY
        );
        ctx.closePath();
        ctx.fillStyle = skirtGrad;
        ctx.fill();

        // Thin delicate gold piping along top waist seam (conforming smoothly to waist curve!)
        ctx.beginPath();
        ctx.moveTo(waistX - waistSpan, skirtTopY);
        ctx.quadraticCurveTo(waistX, skirtTopY + baseCharHeightPx * 0.012 * sP, waistX + waistSpan, skirtTopY);
        ctx.strokeStyle = pal.girlTrim;
        ctx.lineWidth = Math.max(1.4, baseCharHeightPx * 0.006 * sP);
        ctx.lineCap = 'round';
        ctx.stroke();

        // Subtle curved fabric pleat lines following hip contour
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
        ctx.lineWidth = Math.max(1, baseCharHeightPx * 0.004 * sP);
        for (const fSign of [-0.55, -0.18, 0.18, 0.55]) {
          ctx.beginPath();
          ctx.moveTo(waistX + waistSpan * fSign * 0.85, skirtTopY + baseCharHeightPx * 0.015 * sP);
          ctx.quadraticCurveTo(
            rig.pelvis.x + hipHalf * fSign * 1.02,
            rig.pelvis.y + baseCharHeightPx * 0.04 * sP,
            rig.pelvis.x + skirtHemHalf * fSign * 0.94,
            skirtBotY
          );
          ctx.stroke();
        }
      }
    },
  });

  // 4. Head, CGI Face & Physics Hair
  layers.push({
    z: rig.head.z + 0.016,
    draw: () => {
      drawCinematicFaceAndHead(
        ctx,
        role,
        rig.head,
        rig.neck,
        pose,
        rig.head.scale,
        baseCharHeightPx,
        tSec,
        isPlaying,
        hairSim
      );
    },
  });

  // 5. Continuous Seamless Arms & Sculpted 5-Finger Hands
  const addArm = (
    shoulder: ProjectedPoint,
    elbow: ProjectedPoint,
    wrist: ProjectedPoint,
    side: 'L' | 'R'
  ) => {
    const armZ = avgZ(shoulder, elbow, wrist);
    layers.push({
      z: armZ,
      draw: () => {
        const sS = shoulder.scale;
        const sE = elbow.scale;
        const sW = wrist.scale;

        if (!isGirl) {
          // Boy: ONE seamless tailored sleeve from shoulder cap -> elbow -> wrist cuff
          drawSeamlessLimb(
            ctx,
            shoulder,
            elbow,
            wrist,
            baseCharHeightPx * 0.036 * sS,
            baseCharHeightPx * 0.028 * sE,
            baseCharHeightPx * 0.021 * sW,
            0.04,
            0.02,
            pal.boyJacketLight,
            pal.boyJacket,
            pal.boyJacketShade,
            true,
            false
          );
        } else {
          // Girl: ONE seamless bare arm (deltoid -> elbow -> graceful forearm -> slender wrist)
          drawSeamlessLimb(
            ctx,
            shoulder,
            elbow,
            wrist,
            baseCharHeightPx * 0.025 * sS,
            baseCharHeightPx * 0.019 * sE,
            baseCharHeightPx * 0.0135 * sW,
            0.04,
            0.02,
            skinLight,
            skinMid,
            skinShadow,
            true,
            false
          );

          // Delicate curved gold wrist bangle matching wrist orientation
          const wN = perpNorm(elbow, wrist);
          const bR = baseCharHeightPx * 0.0145 * sW;
          ctx.beginPath();
          ctx.moveTo(wrist.x - wN.x * bR, wrist.y - wN.y * bR);
          ctx.lineTo(wrist.x + wN.x * bR, wrist.y + wN.y * bR);
          ctx.strokeStyle = pal.girlTrim;
          ctx.lineWidth = Math.max(1.6, baseCharHeightPx * 0.006 * sW);
          ctx.lineCap = 'round';
          ctx.stroke();
        }

        drawSculptedHand(
          ctx,
          wrist,
          elbow,
          side,
          sW,
          baseCharHeightPx,
          role,
          skinLight,
          skinMid,
          skinShadow,
          pose.handMudra
        );
      },
    });
  };
  addArm(rig.shoulderL, rig.elbowL, rig.wristL, 'L');
  addArm(rig.shoulderR, rig.elbowR, rig.wristR, 'R');

  layers.sort((a, b) => a.z - b.z);
  for (const layer of layers) {
    layer.draw();
  }
}
