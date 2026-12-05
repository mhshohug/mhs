import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  DanceCameraMode,
  DanceEmotion,
  DanceFingerPose,
  DancerSkeletonPose,
  DanceStoryAction,
  DanceStyle,
  DuetMode,
  Vec3,
} from './danceChoreography';

export interface DanceCamera3DState {
  panX: number;
  panY: number;
  zoom: number;
  yaw: number;
  pitch: number;
  roll: number;
  beatPulse: number;
}

const STYLE_ACCENTS: Record<DanceStyle, { keyWarmth: number; rimColor: number; rimBoost: number }> = {
  indian: { keyWarmth: 0xffe4be, rimColor: 0xffbf6e, rimBoost: 1.0 },
  hiphop: { keyWarmth: 0xffdeb4, rimColor: 0xffa858, rimBoost: 1.06 },
  freestyle: { keyWarmth: 0xffe8c8, rimColor: 0xffca7e, rimBoost: 1.02 },
  classic: { keyWarmth: 0xffe0b6, rimColor: 0xffb462, rimBoost: 0.96 },
};

export function createInitialCamera3DState(): DanceCamera3DState {
  return {
    panX: 0,
    panY: 0.02,
    zoom: 0.94,
    yaw: 0.02,
    pitch: 0.045,
    roll: 0,
    beatPulse: 0,
  };
}

/**
 * Calm Wide-Stage Cinema Camera — pulled back so both dancers & full stage space read clearly!
 */
export function computeCamera3DTarget(
  mode: DanceCameraMode,
  isPlaying: boolean,
  beatFloat: number,
  liveEnergy: number,
  _tSec: number
): DanceCamera3DState {
  if (!isPlaying) {
    return {
      panX: 0,
      panY: 0.02,
      zoom: 0.94,
      yaw: 0.02,
      pitch: 0.045,
      roll: 0,
      beatPulse: 0,
    };
  }

  const beatPhase = beatFloat * Math.PI * 2;
  const beatKick = Math.pow(Math.max(0, Math.sin(beatPhase)), 3) * liveEnergy;

  if (mode === 'closeup_duo') {
    return {
      panX: 0,
      panY: 0.06,
      zoom: 1.03,
      yaw: 0.015,
      pitch: 0.038,
      roll: 0,
      beatPulse: beatKick,
    };
  }
  if (mode === 'medium_groove') {
    return {
      panX: 0,
      panY: 0.025,
      zoom: 0.96,
      yaw: 0.02,
      pitch: 0.045,
      roll: 0,
      beatPulse: beatKick,
    };
  }
  return {
    panX: 0,
    panY: 0.02,
    zoom: 0.92,
    yaw: 0.02,
    pitch: 0.048,
    roll: 0,
    beatPulse: beatKick,
  };
}

export function stepCamera3DState(
  cur: DanceCamera3DState,
  target: DanceCamera3DState,
  dt: number
): DanceCamera3DState {
  const k = 1 - Math.exp(-Math.min(0.1, dt) * 2.4);
  const pulseK = 1 - Math.exp(-Math.min(0.1, dt) * 12);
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

/**
 * Story-driven Real-Life Couple Stage Positioning (Intimate Husband-Wife / GF-BF Holds & Asian Promenade)
 */
export function computeDuetPartnerPlacement(
  duetMode: DuetMode,
  isPlaying: boolean,
  beatFloat: number,
  _tSec: number,
  storyAction?: DanceStoryAction
): { boyOffset: Vec3; girlOffset: Vec3; boyYawBias: number; girlYawBias: number } {
  if (!isPlaying) {
    return {
      girlOffset: { x: -0.22, y: 0, z: 0.02 },
      boyOffset: { x: 0.22, y: 0, z: -0.02 },
      girlYawBias: 0.24,
      boyYawBias: -0.24,
    };
  }

  const bar = beatFloat * 0.25;
  const gentleDrift = Math.sin(bar * Math.PI * 0.5) * 0.035;

  if (storyAction === 'waist_embrace_sway' || storyAction === 'shoulder_lean_sway') {
    const closeX = storyAction === 'shoulder_lean_sway' ? 0.185 : 0.205;
    return {
      girlOffset: { x: -closeX + gentleDrift * 0.5, y: 0, z: 0.035 },
      boyOffset: { x: closeX + gentleDrift * 0.5, y: 0, z: -0.025 },
      girlYawBias: storyAction === 'shoulder_lean_sway' ? 0.22 : 0.42,
      boyYawBias: storyAction === 'shoulder_lean_sway' ? -0.26 : -0.46,
    };
  }

  if (storyAction === 'both_hands_gaze') {
    return {
      girlOffset: { x: -0.245, y: 0, z: 0.02 + gentleDrift * 0.4 },
      boyOffset: { x: 0.245, y: 0, z: -0.02 - gentleDrift * 0.4 },
      girlYawBias: 0.58,
      boyYawBias: -0.58,
    };
  }

  if (storyAction === 'shy_turn_pull_back') {
    const phraseFrac = ((beatFloat / 8) % 1 + 1) % 1;
    const pullCloser = Math.sin(Math.min(1, phraseFrac / 0.85) * Math.PI) * 0.045;
    return {
      girlOffset: { x: -0.235 + pullCloser, y: 0, z: 0.065 },
      boyOffset: { x: 0.235 - pullCloser * 0.4, y: 0, z: -0.045 },
      girlYawBias: 0.28,
      boyYawBias: -0.34,
    };
  }

  if (storyAction === 'orbit_circle' || duetMode === 'partner_orbit') {
    const theta = bar * Math.PI * 0.55;
    const rx = 0.255;
    const rz = 0.135;
    const gx = -Math.cos(theta) * rx;
    const gz = Math.sin(theta) * rz;
    return {
      girlOffset: { x: gx, y: 0, z: gz },
      boyOffset: { x: -gx, y: 0, z: -gz },
      girlYawBias: 0.22 - Math.sin(theta) * 0.16,
      boyYawBias: -0.22 + Math.sin(theta) * 0.16,
    };
  }

  if (storyAction === 'sad_longing') {
    return {
      girlOffset: { x: -0.215, y: 0, z: 0.035 },
      boyOffset: { x: 0.215, y: 0, z: -0.03 },
      girlYawBias: 0.20,
      boyYawBias: -0.30,
    };
  }

  if (storyAction === 'hand_hold_sway' || storyAction === 'romantic_gaze') {
    return {
      girlOffset: { x: -0.235, y: 0, z: 0.025 },
      boyOffset: { x: 0.235, y: 0, z: -0.025 },
      girlYawBias: 0.34,
      boyYawBias: -0.34,
    };
  }

  if (storyAction === 'heart_confession') {
    return {
      girlOffset: { x: -0.235, y: 0, z: 0.03 },
      boyOffset: { x: 0.235, y: 0, z: -0.01 },
      girlYawBias: 0.38,
      boyYawBias: -0.44,
    };
  }

  if (storyAction === 'playful_tease') {
    return {
      girlOffset: { x: -0.245, y: 0, z: 0.05 },
      boyOffset: { x: 0.245, y: 0, z: -0.04 },
      girlYawBias: 0.28,
      boyYawBias: -0.36,
    };
  }

  if (storyAction === 'underarm_twirl') {
    return {
      girlOffset: { x: -0.245, y: 0, z: 0.03 },
      boyOffset: { x: 0.245, y: 0, z: -0.02 },
      girlYawBias: 0.20,
      boyYawBias: -0.28,
    };
  }

  if (storyAction === 'bhangra_celebration') {
    return {
      girlOffset: { x: -0.265, y: 0, z: 0.02 },
      boyOffset: { x: 0.265, y: 0, z: -0.02 },
      girlYawBias: 0.18,
      boyYawBias: -0.18,
    };
  }

  switch (duetMode) {
    case 'boy_lead':
      return {
        girlOffset: { x: -0.25, y: 0, z: -0.03 },
        boyOffset: { x: 0.24, y: 0, z: 0.05 },
        girlYawBias: 0.24,
        boyYawBias: -0.18,
      };
    case 'girl_lead':
      return {
        girlOffset: { x: -0.24, y: 0, z: 0.06 },
        boyOffset: { x: 0.25, y: 0, z: -0.04 },
        girlYawBias: 0.16,
        boyYawBias: -0.26,
      };
    case 'mirror':
      return {
        girlOffset: { x: -0.255, y: 0, z: 0.01 },
        boyOffset: { x: 0.255, y: 0, z: -0.01 },
        girlYawBias: 0.22,
        boyYawBias: -0.22,
      };
    case 'call_response':
      return {
        girlOffset: { x: -0.255, y: 0, z: 0.03 },
        boyOffset: { x: 0.255, y: 0, z: -0.03 },
        girlYawBias: 0.24,
        boyYawBias: -0.24,
      };
    case 'sync':
    default:
      return {
        girlOffset: { x: -0.255, y: 0, z: 0.01 },
        boyOffset: { x: 0.255, y: 0, z: -0.01 },
        girlYawBias: 0.18,
        boyYawBias: -0.18,
      };
  }
}

// Pre-allocated zero-GC scratch helpers
const _vA = new THREE.Vector3();
const _vB = new THREE.Vector3();
const _vC = new THREE.Vector3();
const _vD = new THREE.Vector3();
const _vDir = new THREE.Vector3();
const _vDir2 = new THREE.Vector3();
const _vPole = new THREE.Vector3();
const _vMid = new THREE.Vector3();
const _vUp = new THREE.Vector3(0, 1, 0);
const _vFwd = new THREE.Vector3();
const _vRight = new THREE.Vector3();
const _vAxisX = new THREE.Vector3();
const _vAxisZ = new THREE.Vector3();
const _qYaw = new THREE.Quaternion();
const _qLocal = new THREE.Quaternion();
const _eLocal = new THREE.Euler(0, 0, 0, 'YXZ');
const _mRot = new THREE.Matrix4();

function seededNoise(seed: number): number {
  const s = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return s - Math.floor(s);
}

// ============================================================================
// PIXAR / DISNEY-STYLE PBR PROCEDURAL TEXTURES (REALISTIC FILM SKIN, IRIS, CLOTH)
// ============================================================================

function createMovieFaceTexture(isGirl: boolean): THREE.CanvasTexture {
  const sz = 1024;
  const c = document.createElement('canvas');
  c.width = sz;
  c.height = sz;
  const ctx = c.getContext('2d')!;

  // Rich natural animated-film skin base with warm organic hue variation
  ctx.fillStyle = isGirl ? '#efaf8f' : '#d6906d';
  ctx.fillRect(0, 0, sz, sz);

  // Soft contour across central face (T-zone highlight vs sculpted cheekbone/jaw perimeter)
  const centerGlow = ctx.createRadialGradient(512, 495, 65, 512, 505, 415);
  centerGlow.addColorStop(0, isGirl ? 'rgba(255, 228, 212, 0.28)' : 'rgba(245, 196, 166, 0.22)');
  centerGlow.addColorStop(0.62, 'rgba(235, 168, 138, 0.05)');
  centerGlow.addColorStop(1, isGirl ? 'rgba(165, 92, 70, 0.22)' : 'rgba(128, 66, 48, 0.28)');
  ctx.fillStyle = centerGlow;
  ctx.fillRect(0, 0, sz, sz);

  // Feathered soft hairline transition (individual wisps instead of hard helmet line)
  const topGrad = ctx.createLinearGradient(0, 0, 0, 285);
  topGrad.addColorStop(0, '#161012');
  topGrad.addColorStop(0.54, '#201718');
  topGrad.addColorStop(1, 'rgba(32, 24, 25, 0)');
  ctx.fillStyle = topGrad;
  ctx.fillRect(0, 0, sz, 285);

  ctx.strokeStyle = 'rgba(28, 20, 20, 0.44)';
  ctx.lineWidth = 2.0;
  for (let i = 0; i < 72; i++) {
    const x = 176 + (i / 72) * 672;
    const len = 22 + seededNoise(i * 4.7) * 28;
    ctx.beginPath();
    ctx.moveTo(x, 208);
    ctx.quadraticCurveTo(x + (seededNoise(i * 2.1) - 0.5) * 14, 208 + len * 0.5, x + (i < 36 ? -6 : 6), 208 + len);
    ctx.stroke();
  }

  // Gentle natural under-chin blend matching neck skin cleanly
  const chinShade = ctx.createLinearGradient(0, 725, 0, sz);
  chinShade.addColorStop(0, 'rgba(142, 68, 48, 0)');
  chinShade.addColorStop(0.55, 'rgba(132, 62, 44, 0.12)');
  chinShade.addColorStop(1, 'rgba(128, 60, 42, 0.14)');
  ctx.fillStyle = chinShade;
  ctx.fillRect(0, 725, sz, sz - 725);

  const addSoftRadial = (cx: number, cy: number, rx: number, ry: number, col: string) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(1, ry / rx);
    const g = ctx.createRadialGradient(0, 0, 2, 0, 0, rx);
    g.addColorStop(0, col);
    g.addColorStop(1, 'rgba(210, 100, 80, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, rx, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  // Subtle organic skin micro-texture
  for (let i = 0; i < 160; i++) {
    const px = 260 + seededNoise(i * 3.31) * 504;
    const py = 320 + seededNoise(i * 7.17) * 340;
    const rad = 0.9 + seededNoise(i * 1.9) * 1.25;
    ctx.fillStyle = i % 3 === 0 ? 'rgba(255, 232, 214, 0.08)' : 'rgba(148, 82, 58, 0.06)';
    ctx.beginPath();
    ctx.arc(px, py, rad, 0, Math.PI * 2);
    ctx.fill();
  }

  if (isGirl) {
    // Rosy translucent peach cheek glow + illuminated cheekbone highlight
    addSoftRadial(404, 550, 56, 32, 'rgba(226, 102, 88, 0.25)');
    addSoftRadial(620, 550, 56, 32, 'rgba(226, 102, 88, 0.25)');
    addSoftRadial(418, 526, 36, 16, 'rgba(255, 232, 218, 0.18)');
    addSoftRadial(606, 526, 36, 16, 'rgba(255, 232, 218, 0.18)');
    addSoftRadial(512, 558, 20, 14, 'rgba(228, 128, 112, 0.16)');
  } else {
    // Boy: sculpted chiseled male cheek hollow & warm jawline definition (kills round baby-face feel!)
    addSoftRadial(388, 584, 54, 24, 'rgba(128, 66, 44, 0.25)');
    addSoftRadial(636, 584, 54, 24, 'rgba(128, 66, 44, 0.25)');
    addSoftRadial(412, 536, 38, 16, 'rgba(255, 224, 198, 0.14)');
    addSoftRadial(612, 536, 38, 16, 'rgba(255, 224, 198, 0.14)');
  }

  // Deep realistic orbital socket shadow & feathered brow under-stroke accent
  addSoftRadial(442, 488, 46, 34, isGirl ? 'rgba(144, 76, 58, 0.24)' : 'rgba(116, 58, 42, 0.30)');
  addSoftRadial(582, 488, 46, 34, isGirl ? 'rgba(144, 76, 58, 0.24)' : 'rgba(116, 58, 42, 0.30)');
  addSoftRadial(442, 524, 34, 14, isGirl ? 'rgba(155, 86, 68, 0.14)' : 'rgba(128, 68, 52, 0.16)');
  addSoftRadial(582, 524, 34, 14, isGirl ? 'rgba(155, 86, 68, 0.14)' : 'rgba(128, 68, 52, 0.16)');

  // Soft natural eyebrow follicle tint directly beneath 3D sculpted brows
  for (const s of [-1, 1]) {
    ctx.strokeStyle = isGirl ? 'rgba(40, 26, 22, 0.42)' : 'rgba(34, 22, 18, 0.56)';
    ctx.lineWidth = isGirl ? 4.2 : 6.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(512 + s * 36, isGirl ? 426 : 432);
    ctx.quadraticCurveTo(512 + s * 76, isGirl ? 412 : 421, 512 + s * 116, isGirl ? 428 : 434);
    ctx.stroke();
  }

  // Natural upper eyelid fold crease
  for (const s of [-1, 1]) {
    ctx.strokeStyle = isGirl ? 'rgba(128, 64, 48, 0.38)' : 'rgba(108, 52, 38, 0.42)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(512 + s * 42, 458);
    ctx.quadraticCurveTo(512 + s * 74, 444, 512 + s * 105, 459);
    ctx.stroke();
  }

  // Refined sunlit nose bridge, philtrum dimple & subtle alar shadows
  const noseBridgeGrad = ctx.createLinearGradient(512, 480, 512, 566);
  noseBridgeGrad.addColorStop(0, 'rgba(255, 240, 226, 0)');
  noseBridgeGrad.addColorStop(0.55, 'rgba(255, 238, 224, 0.28)');
  noseBridgeGrad.addColorStop(1, 'rgba(255, 240, 226, 0.42)');
  ctx.strokeStyle = noseBridgeGrad;
  ctx.lineWidth = isGirl ? 4.2 : 5.4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(512, 484);
  ctx.lineTo(512, 558);
  ctx.stroke();

  addSoftRadial(512, 571, 20, 11, 'rgba(142, 68, 50, 0.34)');
  addSoftRadial(496, 569, 6.2, 4.0, 'rgba(98, 40, 28, 0.38)');
  addSoftRadial(528, 569, 6.2, 4.0, 'rgba(98, 40, 28, 0.38)');
  addSoftRadial(512, 600, 9, 14, 'rgba(155, 84, 66, 0.18)');

  // Natural sculpted multi-toned lips with soft vermilion fade & crisp attractive shape
  const mouthY = isGirl ? 620 : 622;
  addSoftRadial(480, mouthY + 1, 9, 6, 'rgba(120, 56, 42, 0.18)');
  addSoftRadial(544, mouthY + 1, 9, 6, 'rgba(120, 56, 42, 0.18)');

  if (isGirl) {
    const upperGrad = ctx.createLinearGradient(0, mouthY - 9, 0, mouthY + 2);
    upperGrad.addColorStop(0, '#d95360');
    upperGrad.addColorStop(1, '#b83242');
    ctx.fillStyle = upperGrad;
    ctx.beginPath();
    ctx.moveTo(470, mouthY);
    ctx.quadraticCurveTo(490, mouthY - 10.5, 503, mouthY - 7.8);
    ctx.quadraticCurveTo(512, mouthY - 4.5, 521, mouthY - 7.8);
    ctx.quadraticCurveTo(534, mouthY - 10.5, 554, mouthY);
    ctx.quadraticCurveTo(512, mouthY + 3.5, 470, mouthY);
    ctx.closePath();
    ctx.fill();

    const lowerGrad = ctx.createLinearGradient(0, mouthY, 0, mouthY + 16);
    lowerGrad.addColorStop(0, '#b83242');
    lowerGrad.addColorStop(0.50, '#e06b78');
    lowerGrad.addColorStop(1, 'rgba(235, 150, 145, 0.22)');
    ctx.fillStyle = lowerGrad;
    ctx.beginPath();
    ctx.moveTo(472, mouthY + 0.5);
    ctx.quadraticCurveTo(512, mouthY + 16.5, 552, mouthY + 0.5);
    ctx.quadraticCurveTo(512, mouthY + 3.8, 472, mouthY + 0.5);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = 'rgba(92, 24, 34, 0.72)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(470, mouthY);
    ctx.quadraticCurveTo(512, mouthY + 4.2, 554, mouthY);
    ctx.stroke();

    ctx.fillStyle = 'rgba(255, 240, 238, 0.58)';
    ctx.beginPath();
    ctx.ellipse(512, mouthY + 6.8, 9.5, 2.2, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    const mGrad = ctx.createLinearGradient(0, mouthY - 6, 0, mouthY + 10);
    mGrad.addColorStop(0, '#b56c5d');
    mGrad.addColorStop(0.55, '#c27968');
    mGrad.addColorStop(1, 'rgba(195, 128, 110, 0.14)');
    ctx.fillStyle = mGrad;
    ctx.beginPath();
    ctx.moveTo(487, mouthY);
    ctx.quadraticCurveTo(500, mouthY - 5.8, 512, mouthY - 3.6);
    ctx.quadraticCurveTo(524, mouthY - 5.8, 537, mouthY);
    ctx.quadraticCurveTo(512, mouthY + 10.2, 487, mouthY);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = 'rgba(84, 38, 30, 0.68)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(487, mouthY);
    ctx.quadraticCurveTo(512, mouthY + 2.8, 537, mouthY);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createMovieEyeTexture(isGirl: boolean): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;

  // Natural warm sclera with soft upper lid ambient occlusion & subtle corner warmth
  ctx.fillStyle = '#f6f3ee';
  ctx.fillRect(0, 0, 512, 512);
  const scleraTop = ctx.createLinearGradient(0, 90, 0, 245);
  scleraTop.addColorStop(0, 'rgba(128, 120, 140, 0.52)');
  scleraTop.addColorStop(1, 'rgba(128, 120, 140, 0)');
  ctx.fillStyle = scleraTop;
  ctx.fillRect(0, 90, 512, 155);

  const cornerGlow = ctx.createRadialGradient(256, 260, 140, 256, 260, 256);
  cornerGlow.addColorStop(0, 'rgba(246, 243, 238, 0)');
  cornerGlow.addColorStop(1, 'rgba(218, 158, 150, 0.34)');
  ctx.fillStyle = cornerGlow;
  ctx.fillRect(0, 0, 512, 512);

  const cx = 256;
  const cy = 262;
  const rx = isGirl ? 84 : 76;
  const ry = isGirl ? 95 : 85;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(1, ry / rx);

  // Realistic multi-ring animated-movie iris (rich warm hazel-chestnut for girl, deep amber-brown-slate for boy)
  const irisGrad = ctx.createRadialGradient(0, 0, rx * 0.24, 0, 0, rx);
  if (isGirl) {
    irisGrad.addColorStop(0, '#5a321e');
    irisGrad.addColorStop(0.55, '#864c2c');
    irisGrad.addColorStop(0.86, '#3e2218');
    irisGrad.addColorStop(1, '#1a100d');
  } else {
    irisGrad.addColorStop(0, '#3a2d28');
    irisGrad.addColorStop(0.58, '#5a4334');
    irisGrad.addColorStop(0.86, '#261e1c');
    irisGrad.addColorStop(1, '#120e10');
  }
  ctx.fillStyle = irisGrad;
  ctx.beginPath();
  ctx.arc(0, 0, rx, 0, Math.PI * 2);
  ctx.fill();

  // Delicate radial iris fibers for animated film eye realism
  ctx.strokeStyle = isGirl ? 'rgba(230, 168, 108, 0.30)' : 'rgba(182, 145, 112, 0.26)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 42; i++) {
    const a = (i / 42) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * rx * 0.34, Math.sin(a) * rx * 0.34);
    ctx.lineTo(Math.cos(a) * rx * 0.88, Math.sin(a) * rx * 0.88);
    ctx.stroke();
  }

  // Crisp dark pupil
  ctx.fillStyle = '#0c0a0e';
  ctx.beginPath();
  ctx.arc(0, 0, rx * 0.40, 0, Math.PI * 2);
  ctx.fill();

  // Clean subtle film specular catchlight
  ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
  ctx.beginPath();
  ctx.arc(-rx * 0.30, -rx * 0.30, rx * 0.16, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
  ctx.beginPath();
  ctx.arc(rx * 0.24, rx * 0.24, rx * 0.07, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Multi-Map Procedural Realistic Hair Groom (sRGB Albedo + Linear Micro-Fiber BumpMap + RoughnessMap + Feathered Strand AlphaMap)
 * Micro-fiber bump ridges break flat plastic reflections into 1,000+ silky individual hair strands!
 */
function createRealisticHairMaps(isGirl: boolean): {
  colorMap: THREE.CanvasTexture;
  alphaMap: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
} {
  const sz = 512;
  const colC = document.createElement('canvas');
  colC.width = sz;
  colC.height = sz;
  const ctx = colC.getContext('2d')!;

  const alpC = document.createElement('canvas');
  alpC.width = sz;
  alpC.height = sz;
  const aCtx = alpC.getContext('2d')!;

  const bmpC = document.createElement('canvas');
  bmpC.width = sz;
  bmpC.height = sz;
  const bCtx = bmpC.getContext('2d')!;

  const rghC = document.createElement('canvas');
  rghC.width = sz;
  rghC.height = sz;
  const rCtx = rghC.getContext('2d')!;

  // Rich natural silky multi-tonal chestnut and golden-brown highlights base
  const baseGrad = ctx.createLinearGradient(0, 0, 0, sz);
  baseGrad.addColorStop(0, '#221412');
  baseGrad.addColorStop(0.40, '#36211a');
  baseGrad.addColorStop(0.75, '#523428');
  baseGrad.addColorStop(1, '#6b4737');
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, sz, sz);

  // Neutral bump & natural matte hair roughness base (0.76 -> rgb(194,194,194))
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, sz, sz);
  rCtx.fillStyle = isGirl ? '#b6b6b6' : '#c8c8c8';
  rCtx.fillRect(0, 0, sz, sz);

  // Alpha soft feathering into delicate separated natural hair strands at tips
  aCtx.fillStyle = '#000000';
  aCtx.fillRect(0, 0, sz, sz);
  const rootSolid = aCtx.createLinearGradient(0, 0, 0, sz * 0.78);
  rootSolid.addColorStop(0, '#ffffff');
  rootSolid.addColorStop(0.65, '#ffffff');
  rootSolid.addColorStop(1, 'rgba(255, 255, 255, 0.05)');
  aCtx.fillStyle = rootSolid;
  aCtx.fillRect(0, 0, sz, sz * 0.78);

  // Paint 2,200 ultra-fine wavy hair fibers across Color, Bump, Roughness & Alpha for genuine silky non-plastic hair!
  const tones = ['#1a0f0d', '#2b1a15', '#3d261e', '#523428', '#694635', '#825944', '#9d6d53'];
  for (let i = 0; i < 2200; i++) {
    const x0 = seededNoise(i * 2.13) * sz;
    const wave = (seededNoise(i * 5.71) - 0.5) * 16;
    const x1 = x0 + wave;
    const lenFrac = 0.65 + seededNoise(i * 8.33) * 0.35;
    const yEnd = lenFrac * sz;
    const w = 0.45 + seededNoise(i * 3.77) * 1.05;

    ctx.strokeStyle = tones[i % tones.length];
    ctx.globalAlpha = 0.26 + seededNoise(i * 9.19) * 0.46;
    ctx.lineWidth = w;
    ctx.beginPath();
    ctx.moveTo(x0, 0);
    ctx.bezierCurveTo(x0 + wave * 0.45, sz * 0.33, x1 - wave * 0.35, sz * 0.68, x1, yEnd);
    ctx.stroke();

    const bVal = i % 2 === 0 ? Math.round(152 + seededNoise(i * 4.1) * 98) : Math.round(32 + seededNoise(i * 6.3) * 72);
    bCtx.strokeStyle = `rgb(${bVal},${bVal},${bVal})`;
    bCtx.globalAlpha = 0.62;
    bCtx.lineWidth = w * 0.85;
    bCtx.beginPath();
    bCtx.moveTo(x0, 0);
    bCtx.bezierCurveTo(x0 + wave * 0.45, sz * 0.33, x1 - wave * 0.35, sz * 0.68, x1, sz);
    bCtx.stroke();

    const rVal = Math.round((isGirl ? 148 : 170) + seededNoise(i * 1.7) * 76);
    rCtx.strokeStyle = `rgb(${rVal},${rVal},${rVal})`;
    rCtx.globalAlpha = 0.48;
    rCtx.lineWidth = w;
    rCtx.beginPath();
    rCtx.moveTo(x0, 0);
    rCtx.bezierCurveTo(x0 + wave * 0.45, sz * 0.33, x1 - wave * 0.35, sz * 0.68, x1, sz);
    rCtx.stroke();

    if (i < 680) {
      aCtx.strokeStyle = i % 5 === 0 ? '#b2b2b2' : '#ffffff';
      aCtx.globalAlpha = 0.70 + seededNoise(i * 6.41) * 0.30;
      aCtx.lineWidth = w * 1.25;
      aCtx.beginPath();
      aCtx.moveTo(x0, 0);
      aCtx.bezierCurveTo(x0 + wave * 0.45, sz * 0.33, x1 - wave * 0.35, sz * 0.68, x1, yEnd);
      aCtx.stroke();
    }
  }
  ctx.globalAlpha = 1;
  bCtx.globalAlpha = 1;
  rCtx.globalAlpha = 1;
  aCtx.globalAlpha = 1;

  const sheen = ctx.createLinearGradient(0, sz * 0.16, 0, sz * 0.50);
  sheen.addColorStop(0, 'rgba(98, 72, 60, 0)');
  sheen.addColorStop(0.5, isGirl ? 'rgba(98, 72, 58, 0.14)' : 'rgba(80, 58, 48, 0.08)');
  sheen.addColorStop(1, 'rgba(98, 72, 60, 0)');
  ctx.fillStyle = sheen;
  ctx.fillRect(0, sz * 0.16, sz, sz * 0.34);

  const colorMap = new THREE.CanvasTexture(colC);
  colorMap.colorSpace = THREE.SRGBColorSpace;
  colorMap.wrapS = THREE.RepeatWrapping;
  colorMap.wrapT = THREE.ClampToEdgeWrapping;

  const alphaMap = new THREE.CanvasTexture(alpC);
  alphaMap.colorSpace = THREE.NoColorSpace;
  alphaMap.wrapS = THREE.RepeatWrapping;
  alphaMap.wrapT = THREE.ClampToEdgeWrapping;

  const bumpMap = new THREE.CanvasTexture(bmpC);
  bumpMap.colorSpace = THREE.NoColorSpace;
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.ClampToEdgeWrapping;

  const roughnessMap = new THREE.CanvasTexture(rghC);
  roughnessMap.colorSpace = THREE.NoColorSpace;
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.ClampToEdgeWrapping;

  return { colorMap, alphaMap, bumpMap, roughnessMap };
}

/**
 * Distinct Anatomical Hand Texture (Inner Rosy Palmar Creases vs Dorsal Warm Skin & Tendons)
 * In buildAnatomicalPalmGeo: cosP > 0 (u in [0..0.25] & [0.75..1]) = PALM (+Z); cosP < 0 (u in [0.25..0.75]) = DORSAL (-Z)
 */
function createHandSkinTexture(isGirl: boolean): THREE.CanvasTexture {
  const sz = 512;
  const c = document.createElement('canvas');
  c.width = sz;
  c.height = sz;
  const ctx = c.getContext('2d')!;

  // Base dorsal skin matching arm skin
  ctx.fillStyle = isGirl ? '#efaf8f' : '#d6906d';
  ctx.fillRect(0, 0, sz, sz);

  // Paint warm rosy-blush inner PALM regions (u = 0..0.25 and u = 0.75..1.0)
  const palmColor = isGirl ? '#f7c1b2' : '#e6a590';
  const palmHollow = isGirl ? 'rgba(206, 114, 102, 0.28)' : 'rgba(182, 96, 84, 0.28)';
  const creaseCol = isGirl ? 'rgba(162, 82, 72, 0.48)' : 'rgba(136, 66, 56, 0.50)';

  const paintPalmHalf = (cx: number, xStart: number, w: number) => {
    const grad = ctx.createLinearGradient(xStart, 0, xStart + w, 0);
    grad.addColorStop(0, palmColor);
    grad.addColorStop(1, palmColor);
    ctx.fillStyle = palmColor;
    ctx.fillRect(xStart, 0, w, sz);

    // Warm darker central palmar hollow
    const g = ctx.createRadialGradient(cx, sz * 0.50, 8, cx, sz * 0.50, sz * 0.28);
    g.addColorStop(0, palmHollow);
    g.addColorStop(1, 'rgba(206, 114, 102, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(xStart, sz * 0.15, w, sz * 0.70);
  };

  paintPalmHalf(0, 0, sz * 0.24);
  paintPalmHalf(sz, sz * 0.76, sz * 0.24);

  // Seamless side transition from palm to dorsal skin
  const blendL = ctx.createLinearGradient(sz * 0.20, 0, sz * 0.30, 0);
  blendL.addColorStop(0, palmColor);
  blendL.addColorStop(1, isGirl ? '#efaf8f' : '#d6906d');
  ctx.fillStyle = blendL;
  ctx.fillRect(sz * 0.20, 0, sz * 0.10, sz);

  const blendR = ctx.createLinearGradient(sz * 0.70, 0, sz * 0.80, 0);
  blendR.addColorStop(0, isGirl ? '#efaf8f' : '#d6906d');
  blendR.addColorStop(1, palmColor);
  ctx.fillStyle = blendR;
  ctx.fillRect(sz * 0.70, 0, sz * 0.10, sz);

  // Crisp palmar crease lines (heart line, head line, wrist bracelet crease) wrapping across u=0/1 seam
  ctx.strokeStyle = creaseCol;
  ctx.lineWidth = 2.6;
  ctx.lineCap = 'round';
  for (const offset of [0, sz]) {
    ctx.beginPath();
    ctx.moveTo(offset - sz * 0.16, sz * 0.66);
    ctx.quadraticCurveTo(offset, sz * 0.62, offset + sz * 0.16, sz * 0.68);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(offset - sz * 0.15, sz * 0.48);
    ctx.quadraticCurveTo(offset, sz * 0.45, offset + sz * 0.14, sz * 0.54);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(offset - sz * 0.14, sz * 0.12);
    ctx.lineTo(offset + sz * 0.14, sz * 0.12);
    ctx.stroke();
  }

  // Subtle dorsal extensor tendons & knuckle ridge shadows across center u = [0.34..0.66]
  for (let i = 0; i < 4; i++) {
    const tx = sz * (0.38 + i * 0.08);
    ctx.strokeStyle = 'rgba(255, 224, 202, 0.22)';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(sz * 0.50 + (tx - sz * 0.50) * 0.55, sz * 0.10);
    ctx.lineTo(tx, sz * 0.88);
    ctx.stroke();

    ctx.fillStyle = isGirl ? 'rgba(165, 92, 72, 0.24)' : 'rgba(140, 74, 56, 0.28)';
    ctx.beginPath();
    ctx.ellipse(tx, sz * 0.90, 9, 5, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

function createHoodieClothTexture(): THREE.CanvasTexture {
  const sz = 512;
  const c = document.createElement('canvas');
  c.width = sz;
  c.height = sz;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#e26d35';
  ctx.fillRect(0, 0, sz, sz);

  const topGlow = ctx.createLinearGradient(0, 0, 0, sz * 0.45);
  topGlow.addColorStop(0, 'rgba(255, 200, 152, 0.18)');
  topGlow.addColorStop(1, 'rgba(255, 200, 152, 0)');
  ctx.fillStyle = topGlow;
  ctx.fillRect(0, 0, sz, sz * 0.45);

  const bottomGrad = ctx.createLinearGradient(0, sz * 0.78, 0, sz);
  bottomGrad.addColorStop(0, 'rgba(148, 56, 18, 0)');
  bottomGrad.addColorStop(1, 'rgba(128, 46, 14, 0.28)');
  ctx.fillStyle = bottomGrad;
  ctx.fillRect(0, sz * 0.78, sz, sz * 0.22);

  ctx.strokeStyle = 'rgba(138, 52, 16, 0.18)';
  ctx.lineWidth = 1.4;
  for (let x = 14; x < sz; x += 22) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, sz);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createPinstripeShirtTexture(): THREE.CanvasTexture {
  const sz = 512;
  const c = document.createElement('canvas');
  c.width = sz;
  c.height = sz;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#9296aa';
  ctx.fillRect(0, 0, sz, sz);

  ctx.fillStyle = '#313447';
  const step = 18;
  for (let x = 5; x < sz; x += step) {
    ctx.fillRect(x, 0, 2.6, sz);
  }

  const hemGrad = ctx.createLinearGradient(0, sz * 0.75, 0, sz);
  hemGrad.addColorStop(0, 'rgba(38, 40, 56, 0)');
  hemGrad.addColorStop(1, 'rgba(38, 40, 56, 0.22)');
  ctx.fillStyle = hemGrad;
  ctx.fillRect(0, sz * 0.75, sz, sz * 0.25);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

function createDenimJeansTexture(isGirl: boolean): THREE.CanvasTexture {
  const sz = 1024;
  const c = document.createElement('canvas');
  c.width = sz;
  c.height = sz;
  const ctx = c.getContext('2d')!;

  const baseHex = isGirl ? '#4a72aa' : '#2f497d';
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, sz, sz);

  // Authentic indigo denim thigh/knee stone-wash fade & lower-hem depth
  const verticalWash = ctx.createLinearGradient(0, 0, 0, sz);
  verticalWash.addColorStop(0.0, isGirl ? 'rgba(22, 34, 62, 0.22)' : 'rgba(14, 22, 46, 0.24)');
  verticalWash.addColorStop(0.18, 'rgba(140, 175, 226, 0.08)');
  verticalWash.addColorStop(0.46, isGirl ? 'rgba(186, 214, 248, 0.20)' : 'rgba(136, 172, 228, 0.15)');
  verticalWash.addColorStop(0.76, isGirl ? 'rgba(170, 200, 240, 0.10)' : 'rgba(116, 150, 206, 0.08)');
  verticalWash.addColorStop(1.0, 'rgba(16, 24, 48, 0.28)');
  ctx.fillStyle = verticalWash;
  ctx.fillRect(0, 0, sz, sz);

  // Subtle horizontal denim twill texture
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.036)';
  ctx.lineWidth = 1.2;
  for (let y = 0; y < sz; y += 7) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(sz, y + 7);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(12, 20, 42, 0.045)';
  for (let y = 3; y < sz; y += 9) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(sz, y - 5);
    ctx.stroke();
  }

  // UV layout for trunk (top 28% -> y = 0..286):
  // x = 0 / 1024 = EXACT FRONT CENTER (wraps seamlessly across RepeatWrapping!)
  // x = 256 = right outer hip, x = 512 = back center, x = 768 = left outer hip
  const stitchGold = isGirl ? 'rgba(224, 162, 74, 0.90)' : 'rgba(218, 152, 62, 0.92)';
  const stitchShadow = 'rgba(14, 20, 40, 0.45)';

  // 1) Crisp Darker Indigo Waistband (y = 0..42) + Double Amber Topstitch
  ctx.fillStyle = isGirl ? 'rgba(28, 48, 86, 0.44)' : 'rgba(18, 30, 58, 0.48)';
  ctx.fillRect(0, 0, sz, 42);

  ctx.strokeStyle = stitchGold;
  ctx.lineWidth = 2.4;
  ctx.setLineDash([7, 4]);
  for (const sy of [9, 36]) {
    ctx.beginPath();
    ctx.moveTo(0, sy);
    ctx.lineTo(sz, sy);
    ctx.stroke();
  }
  ctx.setLineDash([]);

  // 2) Front Center Denim Zipper Fly Placket + J-Stitch + Whiskering (wraps across x = 0 & x = 1024)
  const drawWrapped = (fn: (ox: number) => void) => {
    fn(0);
    fn(sz);
  };

  drawWrapped((ox) => {
    // Hip whiskers radiating softly from front fly crease
    ctx.strokeStyle = isGirl ? 'rgba(186, 214, 248, 0.20)' : 'rgba(154, 188, 236, 0.16)';
    ctx.lineWidth = 3.2;
    for (let w = 0; w < 4; w++) {
      const wy = 92 + w * 26;
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(ox + s * 22, wy);
        ctx.quadraticCurveTo(ox + s * 78, wy + 10 + w * 3, ox + s * 138, wy + 2);
        ctx.stroke();
      }
    }

    // Overlapping denim fly fold shadow down center front (y = 42..216) — sleek & realistic without harsh yellow stripe
    ctx.fillStyle = 'rgba(15, 22, 46, 0.36)';
    ctx.fillRect(ox - 2, 42, 6, 174);

    // Subtle denim placket flap highlight beside center fold
    ctx.fillStyle = isGirl ? 'rgba(130, 166, 218, 0.18)' : 'rgba(98, 132, 192, 0.16)';
    ctx.fillRect(ox + 3, 42, 28, 172);

    // Classic Denim J-Stitch (amber parallel double stitch + shadow)
    const strokeJ = (dx: number, col: string, lw: number, dashed: boolean) => {
      ctx.strokeStyle = col;
      ctx.lineWidth = lw;
      if (dashed) ctx.setLineDash([7, 4]);
      else ctx.setLineDash([]);
      ctx.beginPath();
      ctx.moveTo(ox + 31 + dx, 42);
      ctx.lineTo(ox + 31 + dx, 184);
      ctx.quadraticCurveTo(ox + 31 + dx, 216, ox + 2 + dx, 218);
      ctx.stroke();
      ctx.setLineDash([]);
    };
    strokeJ(-1, stitchShadow, 3.2, false);
    strokeJ(0, stitchGold, 2.3, true);
    strokeJ(4.5, stitchGold, 1.8, true);

    // Bar-tack reinforcement stitch at base of fly & front waistband button detail
    ctx.strokeStyle = stitchGold;
    ctx.lineWidth = 3.6;
    ctx.beginPath();
    ctx.moveTo(ox - 3, 212);
    ctx.lineTo(ox + 16, 212);
    ctx.stroke();

    // Brass jeans top button & stitched buttonhole
    ctx.fillStyle = '#3a2a14';
    ctx.beginPath();
    ctx.arc(ox, 22, 8.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d9ac56';
    ctx.beginPath();
    ctx.arc(ox, 22, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#8b6324';
    ctx.beginPath();
    ctx.arc(ox, 22, 2.5, 0, Math.PI * 2);
    ctx.fill();

    // 3) Curved Front Pockets + Copper Rivets + Right Coin Pocket
    for (const sideSign of [-1, 1]) {
      const pTopX = ox + sideSign * 142;
      const pSideX = ox + sideSign * 246;
      const pTopY = 42;
      const pSideY = 148;

      // Darker pocket interior lip shadow
      ctx.strokeStyle = stitchShadow;
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(pTopX, pTopY);
      ctx.quadraticCurveTo(ox + sideSign * 165, 116, pSideX, pSideY);
      ctx.stroke();

      // Double amber topstitch along front pocket curve
      ctx.strokeStyle = stitchGold;
      ctx.lineWidth = 2.4;
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      ctx.moveTo(pTopX - sideSign * 6, pTopY);
      ctx.quadraticCurveTo(ox + sideSign * 159, 122, pSideX, pSideY + 7);
      ctx.stroke();
      ctx.setLineDash([]);

      // Copper corner rivets
      ctx.fillStyle = '#d58c48';
      ctx.beginPath();
      ctx.arc(pTopX - sideSign * 4, pTopY + 12, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(pSideX - sideSign * 8, pSideY + 2, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Small watch/coin pocket on right front hip (x = 166..218)
    ctx.strokeStyle = stitchGold;
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.moveTo(ox + 166, 44);
    ctx.lineTo(ox + 166, 98);
    ctx.lineTo(ox + 220, 98);
    ctx.lineTo(ox + 220, 62);
    ctx.stroke();
  });

  // 4) Back Center Felled Seam, Yoke V-Seam, & Two Patch Pockets (around x = 512)
  ctx.fillStyle = stitchShadow;
  ctx.fillRect(508, 42, 8, 240);
  ctx.strokeStyle = stitchGold;
  ctx.lineWidth = 2.4;
  ctx.setLineDash([7, 4]);
  // Back center double stitch
  ctx.beginPath();
  ctx.moveTo(510, 42);
  ctx.lineTo(510, 272);
  ctx.moveTo(515, 42);
  ctx.lineTo(515, 272);
  ctx.stroke();
  // Western V-yoke seam
  ctx.beginPath();
  ctx.moveTo(256, 62);
  ctx.lineTo(512, 92);
  ctx.lineTo(768, 62);
  ctx.stroke();
  ctx.setLineDash([]);

  // Back pockets
  for (const pxCenter of [394, 630]) {
    ctx.fillStyle = isGirl ? 'rgba(54, 84, 134, 0.34)' : 'rgba(34, 54, 96, 0.36)';
    ctx.beginPath();
    ctx.moveTo(pxCenter - 62, 108);
    ctx.lineTo(pxCenter + 62, 108);
    ctx.lineTo(pxCenter + 54, 212);
    ctx.lineTo(pxCenter, 232);
    ctx.lineTo(pxCenter - 54, 212);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = stitchGold;
    ctx.lineWidth = 2.4;
    ctx.setLineDash([6, 4]);
    ctx.stroke();
    // Classic pocket arc stitching
    ctx.beginPath();
    ctx.moveTo(pxCenter - 50, 146);
    ctx.quadraticCurveTo(pxCenter - 22, 166, pxCenter, 152);
    ctx.quadraticCurveTo(pxCenter + 22, 166, pxCenter + 50, 146);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // 5) Crisp Outseam Topstitch Down Trunk Sides & Leg Outseams (y = 286..1024)
  ctx.strokeStyle = stitchGold;
  ctx.lineWidth = 2.0;
  ctx.setLineDash([7, 5]);
  for (const sx of [256, 768]) {
    ctx.beginPath();
    ctx.moveTo(sx, 42);
    ctx.lineTo(sx, 286);
    ctx.stroke();
  }
  // Leg outer seam (on leg UVs j/halfR = 0.50 -> x = 512) + subtle inner seam (x = 0/1024)
  ctx.beginPath();
  ctx.moveTo(512, 286);
  ctx.lineTo(512, sz);
  ctx.stroke();
  ctx.setLineDash([]);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

function createSunsetSkyTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0.0, '#4a5872');
  grad.addColorStop(0.32, '#867f8b');
  grad.addColorStop(0.58, '#e8bc8d');
  grad.addColorStop(0.84, '#fbe5b9');
  grad.addColorStop(1.0, '#ffe8bc');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  const sun = ctx.createRadialGradient(246, 340, 12, 246, 340, 190);
  sun.addColorStop(0, 'rgba(255, 251, 232, 0.88)');
  sun.addColorStop(0.45, 'rgba(255, 234, 186, 0.36)');
  sun.addColorStop(1, 'rgba(255, 224, 168, 0)');
  ctx.fillStyle = sun;
  ctx.fillRect(0, 0, 512, 512);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSunsetRoadTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#4e484a';
  ctx.fillRect(0, 0, 512, 512);

  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, 'rgba(245, 198, 120, 0.14)');
  grad.addColorStop(0.4, 'rgba(82, 75, 76, 0)');
  grad.addColorStop(1, 'rgba(38, 34, 40, 0.35)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 64; i++) {
    const px = seededNoise(i * 3.1) * 512;
    const py = seededNoise(i * 7.3) * 512;
    ctx.fillStyle = i % 3 === 0 ? 'rgba(250, 215, 155, 0.22)' : 'rgba(34, 30, 36, 0.20)';
    ctx.beginPath();
    ctx.ellipse(px, py, 1.8 + (i % 3), 1.3, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// ============================================================================
// CUSTOM SCULPTED 3D GEOMETRIES (PIXAR HEAD, ANATOMICAL HANDS, HAIR, OUTFITS)
// ============================================================================

function buildTaperedCurveGeo(
  curve: THREE.CatmullRomCurve3,
  radiusAt: (t: number) => number,
  tubularSegs = 16,
  radialSegs = 8
): THREE.BufferGeometry {
  const frames = curve.computeFrenetFrames(tubularSegs, false);
  const verts: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i <= tubularSegs; i++) {
    const t = i / tubularSegs;
    const pt = curve.getPointAt(t);
    const N = frames.normals[i];
    const B = frames.binormals[i];
    const r = Math.max(0.0002, radiusAt(t));

    for (let j = 0; j <= radialSegs; j++) {
      const v = (j / radialSegs) * Math.PI * 2;
      const sin = Math.sin(v);
      const cos = -Math.cos(v);
      verts.push(
        pt.x + r * (cos * N.x + sin * B.x),
        pt.y + r * (cos * N.y + sin * B.y),
        pt.z + r * (cos * N.z + sin * B.z)
      );
      uvs.push(j / radialSegs, t);
    }
  }

  for (let i = 0; i < tubularSegs; i++) {
    for (let j = 0; j < radialSegs; j++) {
      const a = i * (radialSegs + 1) + j;
      const b = (i + 1) * (radialSegs + 1) + j;
      const c = (i + 1) * (radialSegs + 1) + (j + 1);
      const d = i * (radialSegs + 1) + (j + 1);
      indices.push(a, b, d, b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function buildHairStrandBladeGeo(
  curve: THREE.CatmullRomCurve3,
  widthAt: (t: number) => number,
  thicknessAt: (t: number) => number,
  segs = 18
): THREE.BufferGeometry {
  const frames = curve.computeFrenetFrames(segs, false);
  const verts: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const radial = 8;

  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const pt = curve.getPointAt(t);
    const N = frames.normals[i];
    const B = frames.binormals[i];
    const w = Math.max(0.00025, widthAt(t));
    const th = Math.max(0.0002, thicknessAt(t));

    for (let j = 0; j <= radial; j++) {
      const phi = (j / radial) * Math.PI * 2;
      const cosP = Math.cos(phi);
      const sinP = Math.sin(phi);
      const px = sinP * w;
      const pz = cosP * th - Math.abs(sinP) * th * 0.35;
      verts.push(
        pt.x + px * B.x + pz * N.x,
        pt.y + px * B.y + pz * N.y,
        pt.z + px * B.z + pz * N.z
      );
      uvs.push(j / radial, t);
    }
  }

  for (let i = 0; i < segs; i++) {
    for (let j = 0; j < radial; j++) {
      const a = i * (radial + 1) + j;
      const b = (i + 1) * (radial + 1) + j;
      const c = (i + 1) * (radial + 1) + (j + 1);
      const d = i * (radial + 1) + (j + 1);
      indices.push(a, d, b, d, c, b);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function buildSculptedLimbSegmentGeo(
  rStart: number,
  rMid: number,
  rEnd: number,
  midPos = 0.44,
  radialSegs = 14
): THREE.LatheGeometry {
  const pts: THREE.Vector2[] = [];
  const steps = 10;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    let r: number;
    if (t <= midPos) {
      const u = t / midPos;
      r = rStart + (rMid - rStart) * (u * u * (3 - 2 * u));
    } else {
      const u = (t - midPos) / (1 - midPos);
      r = rMid + (rEnd - rMid) * (u * u * (3 - 2 * u));
    }
    pts.push(new THREE.Vector2(Math.max(0.0005, r), t));
  }
  const geo = new THREE.LatheGeometry(pts, radialSegs);
  geo.computeVertexNormals();
  return geo;
}

function buildSleeveOrForearmSkinnedGeo(
  yStart: number,
  yEnd: number,
  L1: number,
  rAt: (y: number, uSeg: number) => { rx: number; rz: number },
  blendW = 0.040
): THREE.BufferGeometry {
  const segsY = 24;
  const segsR = 22;
  const verts: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const skinIndices: number[] = [];
  const skinWeights: number[] = [];

  for (let iy = 0; iy <= segsY; iy++) {
    const frac = iy / segsY;
    const y = yStart + frac * (yEnd - yStart);
    const { rx, rz } = rAt(y, frac);

    const rawB = (y - (L1 - blendW)) / (2 * blendW);
    const clamped = Math.max(0, Math.min(1, rawB));
    const w1 = clamped * clamped * (3 - 2 * clamped);
    const w0 = 1 - w1;

    for (let ir = 0; ir <= segsR; ir++) {
      const phi = (ir / segsR) * Math.PI * 2;
      verts.push(Math.sin(phi) * rx, y, Math.cos(phi) * rz);
      uvs.push(ir / segsR, frac);
      skinIndices.push(0, 1, 0, 0);
      skinWeights.push(w0, w1, 0, 0);
    }
  }

  for (let iy = 0; iy < segsY; iy++) {
    for (let ir = 0; ir < segsR; ir++) {
      const a = iy * (segsR + 1) + ir;
      const b = a + (segsR + 1);
      const c = b + 1;
      const d = a + 1;
      indices.push(a, d, b, d, c, b);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(skinIndices, 4));
  geo.setAttribute('skinWeight', new THREE.Float32BufferAttribute(skinWeights, 4));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * 100% Continuous Topologically Bifurcated Jeans (High-Clarity Waistband -> Sculpted Hip Shelf -> Seamless Front Fly -> Thighs -> Calves)
 * Front fly remains convex & normal-averaged across center (ZERO pinched streak!), while hips flare clearly below cinched waist!
 */
function buildCleanSeamlessJeansGeo(
  hipW: number,
  legL1: number,
  legL2: number,
  isGirl: boolean
): THREE.BufferGeometry {
  const verts: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const skinIndices: number[] = [];
  const skinWeights: number[] = [];

  const pushVert = (
    x: number,
    y: number,
    z: number,
    u: number,
    v: number,
    i0: number,
    i1: number,
    i2: number,
    w0: number,
    w1: number,
    w2: number
  ) => {
    verts.push(x, y, z);
    uvs.push(u, v);
    skinIndices.push(i0, i1, i2, 0);
    const sum = w0 + w1 + w2 || 1;
    skinWeights.push(w0 / sum, w1 / sum, w2 / sum, 0);
  };

  // Natural mid-rise jeans with realistic human crotch height & zero hip/glute shelf
  const yWaist = 0.080;
  const yCrotch = isGirl ? -0.022 : -0.020;

  const calcWeights = (x: number, y: number, side: -1 | 0 | 1): [number, number, number, number, number, number] => {
    const hipY = -0.016;
    const kneeY = hipY - legL1;

    // Waistband & upper pelvic crest follow bPelvis, then blend cleanly over tight 4.8cm hip zone
    if (y >= 0.014) {
      return [0, 1, 3, 1, 0, 0];
    }

    const rawHip = (0.014 - y) / 0.048;
    const ch = Math.max(0, Math.min(1, rawHip));
    const wLeg = ch * ch * (3 - 2 * ch);
    const wPelvis = 1 - wLeg;

    if (side === 0 || (y > yCrotch - 0.005 && Math.abs(x) < 0.005)) {
      const sideBias = Math.max(-1, Math.min(1, x / 0.005));
      const wR = wLeg * (0.5 + sideBias * 0.5);
      const wL = wLeg - wR;
      return [0, 1, 3, wPelvis, wL, wR];
    }

    const thighIdx = side < 0 ? 1 : 3;
    const calfIdx = side < 0 ? 2 : 4;

    // Tight 4.4cm knee blend so knee bends crisply like a real anatomical hinge (zero melting rubber!)
    const rawKnee = (kneeY + 0.022 - y) / 0.044;
    const ck = Math.max(0, Math.min(1, rawKnee));
    const wCalf = ck * ck * (3 - 2 * ck);
    const wThigh = 1 - wCalf;

    return [0, thighIdx, calfIdx, wPelvis, wLeg * wThigh, wLeg * wCalf];
  };

  const halfR = 24;
  const trunkSegsR = halfR * 2; // 48 -> 0..24 Right loop, 24..48 Left loop
  const trunkSegsY = 22;
  // Smooth, proportional hip-to-thigh outer boundary (NO outward saddlebag flare, NO shelf under butt/front hip)
  const thighRxTop = 0.0290;
  const thighRzFront = isGirl ? 0.0370 : 0.0400;
  const thighRzBack = isGirl ? 0.0445 : 0.0440;

  const evalSplitRing = (ir: number): { x: number; z: number; side: -1 | 0 | 1 } => {
    if (ir === 0 || ir === halfR || ir === trunkSegsR) {
      return { x: 0, z: 0, side: 0 };
    }
    if (ir < halfR) {
      const phi = (ir / halfR) * Math.PI;
      const thetaR = 2 * phi - Math.PI * 0.5;
      const sinT = Math.sin(thetaR);
      const cosT = Math.cos(thetaR);
      const rxLocal = sinT >= 0 ? thighRxTop : hipW;
      const rzLocal = cosT >= 0 ? thighRzFront : thighRzBack;
      return {
        x: hipW + sinT * rxLocal,
        z: cosT * rzLocal,
        side: 1,
      };
    }
    const phi = ((ir - halfR) / halfR) * Math.PI;
    const thetaL = 2 * phi + Math.PI * 0.5;
    const sinT = Math.sin(thetaL);
    const cosT = Math.cos(thetaL);
    const rxLocal = sinT <= 0 ? thighRxTop : hipW;
    const rzLocal = cosT >= 0 ? thighRzFront : thighRzBack;
    return {
      x: -hipW + sinT * rxLocal,
      z: cosT * rzLocal,
      side: -1,
    };
  };

  // 1) Continuous Watertight Pelvic Trunk (waist -> smooth subtle hip -> seamless C1 continuation into thighs)
  for (let iy = 0; iy <= trunkSegsY; iy++) {
    const v = iy / trunkSegsY;
    const y = yWaist + v * (yCrotch - yWaist);

    const sv = Math.max(0, (v - 0.54) / 0.46);
    const splitBlend = sv * sv * (3 - 2 * sv);

    const hipCurve = Math.sin(Math.min(1, v / 0.90) * Math.PI * 0.5);
    const wRx = isGirl ? 0.0530 + hipCurve * (hipW + thighRxTop - 0.0530) : 0.0640 + hipCurve * (hipW + thighRxTop - 0.0640);

    // Smooth front profile & beautifully sculpted full gluteal curve tapering smoothly into thighs
    const wRzF = (isGirl ? 0.0360 : 0.0405) * (1 - v) + thighRzFront * v;
    const gluteCurve = Math.sin(Math.min(1, Math.max(0, (v - 0.15) / 0.70)) * Math.PI);
    const gluteDepth = isGirl ? 0.0210 : 0.0150;
    const baseRzB = (isGirl ? 0.0430 : 0.0460) * (1 - v) + thighRzBack * v;

    for (let ir = 0; ir <= trunkSegsR; ir++) {
      const u = ir / trunkSegsR;
      const phi = u * Math.PI * 2;
      const sinP = Math.sin(phi);
      const cosP = Math.cos(phi);

      const wRzB = baseRzB + (cosP < 0 ? gluteCurve * gluteDepth * Math.abs(cosP) : 0);
      const eX = sinP * wRx;
      const eZ = cosP * (cosP >= 0 ? wRzF : wRzB);
      const sp = evalSplitRing(ir);

      const x = eX * (1 - splitBlend) + sp.x * splitBlend;
      const z = eZ * (1 - splitBlend) + sp.z * splitBlend;

      const [i0, i1, i2, w0, w1, w2] = calcWeights(x, y, v > 0.64 ? sp.side : 0);
      pushVert(x, y, z, u, 1.0 - v * 0.28, i0, i1, i2, w0, w1, w2);
    }
  }

  for (let iy = 0; iy < trunkSegsY; iy++) {
    for (let ir = 0; ir < trunkSegsR; ir++) {
      const a = iy * (trunkSegsR + 1) + ir;
      const b = a + (trunkSegsR + 1);
      const c = b + 1;
      const d = a + 1;
      indices.push(a, b, d, b, c, d);
    }
  }

  // 2) Proportional natural human legs continuing seamlessly from yCrotch down to ankle-length jeans hem
  // (Leaving clean 2.2cm sculpted bare ankle above sneaker collar!)
  const legSegsY = 34;
  const yJeansHem = -0.016 - legL1 - legL2 + 0.022;
  const rxKnee = isGirl ? 0.0235 : 0.0252;
  const rzKnee = isGirl ? 0.0265 : 0.0282;
  const rxHem = isGirl ? 0.0195 : 0.0218;
  const rzHem = isGirl ? 0.0210 : 0.0232;

  for (const side of [-1, 1] as const) {
    const baseVIdx = verts.length / 3;
    const centerX = side * hipW;

    for (let iy = 0; iy <= legSegsY; iy++) {
      const v = iy / legSegsY;
      const y = yCrotch + v * (yJeansHem - yCrotch);

      // Continuous monotonic thigh-to-knee taper (v = 0..0.52) with ZERO top step or bulge!
      let rxOuter: number;
      let rzFront: number;
      let rzBack: number;

      if (v <= 0.52) {
        const t = v / 0.52;
        rxOuter = thighRxTop + (rxKnee - thighRxTop) * t;
        rzFront = thighRzFront + (rzKnee - thighRzFront) * t;
        rzBack = thighRzBack + (rzKnee - thighRzBack) * t;
      } else {
        const t = (v - 0.52) / 0.48;
        const calfSw = Math.sin(Math.min(1, t / 0.72) * Math.PI) * (isGirl ? 0.0016 : 0.0018);
        rxOuter = rxKnee + (rxHem - rxKnee) * t + calfSw * 0.65;
        rzFront = rzKnee + (rzHem - rzKnee) * t;
        rzBack = rzKnee + (rzHem - rzKnee) * t + calfSw * 1.35;
      }

      // Anatomical knee cap / joint protrusion at v = 0.52
      const kneeCurve = Math.sin(Math.min(1, Math.max(0, 1 - Math.abs(v - 0.52) / 0.15)) * Math.PI * 0.5);
      rzFront += kneeCurve * (isGirl ? 0.009 : 0.012);

      // Crisp subtle jeans cuff lip at bottom hem
      const hemFlare = v > 0.96 ? ((v - 0.96) / 0.04) * 0.0014 : 0;
      rxOuter += hemFlare;
      rzFront += hemFlare;
      rzBack += hemFlare;

      // Inner thigh clears smoothly over top 32% of leg so inner seam never forms a shelf
      const innerT = Math.min(1, v / 0.32);
      const sInner = innerT * innerT * (3 - 2 * innerT);
      const rxInner = hipW * (1 - sInner) + rxOuter * sInner;

      for (let j = 0; j <= halfR; j++) {
        const theta =
          side > 0
            ? (j / halfR) * Math.PI * 2 - Math.PI * 0.5
            : (j / halfR) * Math.PI * 2 + Math.PI * 0.5;
        const sinT = Math.sin(theta);
        const cosT = Math.cos(theta);

        const isOuter = side > 0 ? sinT >= 0 : sinT <= 0;
        const rxLocal = isOuter ? rxOuter : rxInner;
        const rzLocal = cosT >= 0 ? rzFront : rzBack;

        // Keep exact seam midpoint (j=0 and j=halfR) at x=0 when v===0
        const x = v === 0 && (j === 0 || j === halfR) ? 0 : centerX + sinT * rxLocal;
        const z = v === 0 && (j === 0 || j === halfR) ? 0 : cosT * rzLocal;

        const [i0, i1, i2, w0, w1, w2] = calcWeights(x, y, side);
        pushVert(x, y, z, j / halfR, 0.72 - v * 0.72, i0, i1, i2, w0, w1, w2);
      }
    }

    for (let iy = 0; iy < legSegsY; iy++) {
      for (let j = 0; j < halfR; j++) {
        const a = baseVIdx + iy * (halfR + 1) + j;
        const b = a + (halfR + 1);
        const c = b + 1;
        const d = a + 1;
        indices.push(a, b, d, b, c, d);
      }
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(skinIndices, 4));
  geo.setAttribute('skinWeight', new THREE.Float32BufferAttribute(skinWeights, 4));
  geo.setIndex(indices);
  geo.computeVertexNormals();

  // Weld shading normals smoothly across the front seam (ir=0 and ir=trunkSegsR) so there is ZERO artificial center crease line!
  const normAttr = geo.attributes.normal as THREE.BufferAttribute;
  for (let iy = 0; iy <= trunkSegsY; iy++) {
    const idxA = iy * (trunkSegsR + 1);
    const idxB = idxA + trunkSegsR;
    const nx = normAttr.getX(idxA) + normAttr.getX(idxB);
    const ny = normAttr.getY(idxA) + normAttr.getY(idxB);
    const nz = normAttr.getZ(idxA) + normAttr.getZ(idxB);
    const nLen = Math.hypot(nx, ny, nz) || 1;
    normAttr.setXYZ(idxA, nx / nLen, ny / nLen, nz / nLen);
    normAttr.setXYZ(idxB, nx / nLen, ny / nLen, nz / nLen);
  }
  normAttr.needsUpdate = true;
  return geo;
}

/**
 * Visible Sculpted Anatomical Bare Ankles (protruding cleanly from jeans hem down into sneaker collar!)
 */
function buildBareAnkleGeo(
  hipW: number,
  legL1: number,
  legL2: number,
  isGirl: boolean
): THREE.BufferGeometry {
  const verts: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const skinIndices: number[] = [];
  const skinWeights: number[] = [];

  const yTop = -0.016 - legL1 - legL2 + 0.028;
  const yBot = -0.016 - legL1 - legL2 - 0.008;
  const segsY = 10;
  const segsR = 20;

  for (const side of [-1, 1] as const) {
    const baseVIdx = verts.length / 3;
    const cx = side * hipW;
    const calfIdx = side < 0 ? 2 : 4;

    for (let iy = 0; iy <= segsY; iy++) {
      const v = iy / segsY;
      const y = yTop + v * (yBot - yTop);
      // Subtle ankle bone (malleolus) contour around v = 0.65
      const boneBump = Math.exp(-Math.pow((v - 0.65) / 0.22, 2)) * 0.0014;
      const baseR = isGirl ? 0.0152 : 0.0172;
      const rx = baseR + boneBump;
      const rz = baseR * 1.12;

      for (let ir = 0; ir <= segsR; ir++) {
        const u = ir / segsR;
        const phi = u * Math.PI * 2;
        verts.push(cx + Math.sin(phi) * rx, y, Math.cos(phi) * rz);
        uvs.push(u, 1 - v);
        skinIndices.push(calfIdx, 0, 0, 0);
        skinWeights.push(1, 0, 0, 0);
      }
    }

    for (let iy = 0; iy < segsY; iy++) {
      for (let ir = 0; ir < segsR; ir++) {
        const a = baseVIdx + iy * (segsR + 1) + ir;
        const b = a + (segsR + 1);
        const c = b + 1;
        const d = a + 1;
        indices.push(a, d, b, d, c, b);
      }
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(skinIndices, 4));
  geo.setAttribute('skinWeight', new THREE.Float32BufferAttribute(skinWeights, 4));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function computeSpineWeights3(y: number): [number, number, number] {
  // Lock y <= 0.086 100% to pelvisBone (matching jeans waistband y=0.082..0.084) so waist & pants are welded!
  if (y <= 0.086) {
    return [1, 0, 0];
  }
  if (y <= 0.148) {
    const t = Math.max(0, Math.min(1, (y - 0.086) / (0.148 - 0.086)));
    const s = t * t * (3 - 2 * t);
    return [1 - s, s, 0];
  }
  const t = Math.max(0, Math.min(1, (y - 0.148) / (0.230 - 0.148)));
  const s = t * t * (3 - 2 * t);
  return [0, 1 - s, s];
}

function buildGirlAttractiveTorsoSkinGeo(): THREE.BufferGeometry {
  const segsY = 34;
  const segsR = 42;
  const verts: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const skinIndices: number[] = [];
  const skinWeights: number[] = [];

  const yMin = 0.060;
  const yMax = 0.270;

  for (let iy = 0; iy <= segsY; iy++) {
    const v = iy / segsY;
    const y = yMin + (yMax - yMin) * v;
    const [w0, w1, w2] = computeSpineWeights3(y);

    let rx: number;
    let rz: number;
    if (y < 0.124) {
      // Tucks cleanly inside 0.0530 jeans waistband -> graceful slim waist!
      const u = (y - yMin) / (0.124 - yMin);
      const s = u * u * (3 - 2 * u);
      rx = 0.0512 * (1 - s) + 0.0450 * s;
      rz = 0.0345 * (1 - s) + 0.0320 * s;
    } else if (y < 0.228) {
      const u = (y - 0.124) / (0.228 - 0.124);
      const s = u * u * (3 - 2 * u);
      rx = 0.0435 * (1 - s) + 0.082 * s;
      rz = 0.0315 * (1 - s) + 0.055 * s;
    } else {
      const u = (y - 0.228) / (yMax - 0.228);
      const s = u * u * (3 - 2 * u);
      rx = 0.082 * (1 - s) + 0.054 * s;
      rz = 0.055 * (1 - s) + 0.038 * s;
    }

    for (let ir = 0; ir <= segsR; ir++) {
      const u = ir / segsR;
      const phi = u * Math.PI * 2;
      const sinP = Math.sin(phi);
      const cosP = Math.cos(phi);

      const x = sinP * rx;
      let z = cosP * rz;

      if (cosP < -0.25 && y > 0.082 && y < 0.158) {
        const wy = (y - 0.122) / 0.040;
        const arch = Math.exp(-(wy * wy)) * Math.max(0, -cosP);
        z += arch * 0.0055;
      }

      if (cosP > 0 && y > 0.158 && y < 0.236) {
        const by = (y - 0.194) / 0.036;
        const bx = (Math.abs(sinP) - 0.42) / 0.34;
        const lobe = Math.exp(-(by * by + bx * bx)) * Math.max(0, cosP);
        z += lobe * 0.030;
      }

      // Subtle natural belly-button dimple right above belt line (y ~ 0.098)
      if (cosP > 0.7 && y > 0.086 && y < 0.112) {
        const ny = (y - 0.098) / 0.0065;
        const nx = sinP / 0.085;
        const dimple = Math.exp(-(ny * ny + nx * nx));
        z -= dimple * 0.0036;
      }

      verts.push(x, y, z);
      uvs.push(u, v);
      skinIndices.push(0, 1, 2, 0);
      skinWeights.push(w0, w1, w2, 0);
    }
  }

  for (let iy = 0; iy < segsY; iy++) {
    for (let ir = 0; ir < segsR; ir++) {
      const a = iy * (segsR + 1) + ir;
      const b = a + (segsR + 1);
      const c = b + 1;
      const d = a + 1;
      indices.push(a, d, b, d, c, b);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(skinIndices, 4));
  geo.setAttribute('skinWeight', new THREE.Float32BufferAttribute(skinWeights, 4));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function buildGirlCroppedTopGeo(): THREE.BufferGeometry {
  const segsY = 24;
  const segsR = 42;
  const verts: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const skinIndices: number[] = [];
  const skinWeights: number[] = [];

  const yMin = 0.152;

  for (let iy = 0; iy <= segsY; iy++) {
    const v = iy / segsY;

    for (let ir = 0; ir <= segsR; ir++) {
      const u = ir / segsR;
      const phi = u * Math.PI * 2;
      const sinP = Math.sin(phi);
      const cosP = Math.cos(phi);

      const frontScoop = cosP > 0 ? Math.pow(cosP, 1.4) * 0.040 * (1 - 0.22 * Math.sin(Math.abs(sinP) * Math.PI)) : 0;
      const backScoop = cosP < 0 ? Math.pow(-cosP, 1.4) * 0.016 : 0;
      const sideLift = Math.pow(Math.abs(sinP), 2.0) * 0.008;
      const yTopAtAngle = 0.252 + sideLift - frontScoop - backScoop;
      const y = yMin + (yTopAtAngle - yMin) * v;

      const [w0, w1, w2] = computeSpineWeights3(y);

      const bodyU = Math.min(1, Math.max(0, (y - 0.124) / (0.228 - 0.124)));
      const s = bodyU * bodyU * (3 - 2 * bodyU);
      const rx = (0.0435 * (1 - s) + 0.0825 * s) + 0.0052;
      const rz = (0.0315 * (1 - s) + 0.056 * s) + 0.0052;

      const x = sinP * rx;
      let z = cosP * rz;

      if (cosP > 0 && y > 0.158 && y < 0.236) {
        const by = (y - 0.194) / 0.036;
        const bx = (Math.abs(sinP) - 0.42) / 0.34;
        const lobe = Math.exp(-(by * by + bx * bx)) * Math.max(0, cosP);
        z += lobe * 0.032;
      }

      verts.push(x, y, z);
      uvs.push(u * 2, 1 - v);
      skinIndices.push(0, 1, 2, 0);
      skinWeights.push(w0, w1, w2, 0);
    }
  }

  for (let iy = 0; iy < segsY; iy++) {
    for (let ir = 0; ir < segsR; ir++) {
      const a = iy * (segsR + 1) + ir;
      const b = a + (segsR + 1);
      const c = b + 1;
      const d = a + 1;
      indices.push(a, d, b, d, c, b);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(skinIndices, 4));
  geo.setAttribute('skinWeight', new THREE.Float32BufferAttribute(skinWeights, 4));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Tailored Slim-Athletic V-Taper Fit for Boy's Tucked Inner Tee & Open-Hem Overshirt
 * (Reveals cinched athletic waist, leather belt, buckle, belt loops & denim zipper fly clearly!)
 */
function buildBoyAthleticTopGeo(
  yMin: number,
  yMax: number,
  isOvershirt: boolean,
  openFrontAngle = 0
): THREE.BufferGeometry {
  const segsY = 26;
  const segsR = 38;
  const verts: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const skinIndices: number[] = [];
  const skinWeights: number[] = [];

  for (let iy = 0; iy <= segsY; iy++) {
    const v = iy / segsY;
    const extra = isOvershirt ? 0.0044 : 0;
    const phiMin = openFrontAngle;
    const phiMax = Math.PI * 2 - openFrontAngle;

    for (let ir = 0; ir <= segsR; ir++) {
      const u = ir / segsR;
      const phi = phiMin + (phiMax - phiMin) * u;
      const sinP = Math.sin(phi);
      const cosP = Math.cos(phi);

      const neckScoop = !isOvershirt && cosP > 0 ? Math.pow(cosP, 1.35) * 0.030 * (1 - 0.35 * Math.abs(sinP)) : 0;
      const yTopAtAngle = yMax - neckScoop;
      // Smooth tailored open-overshirt bottom hem skimming cleanly above the belt without sharp corner points
      const frontReveal = isOvershirt && cosP > 0 ? Math.pow(cosP, 0.85) : 0;
      const yBottomAtAngle = isOvershirt ? yMin + frontReveal * 0.014 : yMin;
      const y = yBottomAtAngle + (yTopAtAngle - yBottomAtAngle) * v;

      const [w0, w1, w2] = computeSpineWeights3(y);

      let rx: number;
      let rz: number;
      if (y < 0.128) {
        // Inner tee tucks cleanly inside 0.0640 jeans waistband & cinches athletically at y=0.128!
        const wu = Math.max(0, (y - 0.064) / (0.128 - 0.064));
        const ws = wu * wu * (3 - 2 * wu);
        rx = (0.0622 * (1 - ws) + 0.0620 * ws) + extra;
        rz = (0.0394 * (1 - ws) + 0.0398 * ws) + extra;
      } else if (y < 0.246) {
        const wu = (y - 0.128) / (0.246 - 0.128);
        const ws = wu * wu * (3 - 2 * wu);
        rx = 0.0642 + extra + ws * 0.042;
        rz = 0.0410 + extra + ws * 0.021;
      } else {
        const wu = Math.min(1, (y - 0.246) / Math.max(0.01, yMax - 0.246));
        const ws = wu * wu * (3 - 2 * wu);
        rx = (0.1062 + extra) * (1 - ws) + (openFrontAngle > 0 ? 0.050 : 0.044) * ws;
        rz = (0.0620 + extra) * (1 - ws) + (openFrontAngle > 0 ? 0.036 : 0.032) * ws;
      }

      const x = sinP * rx;
      const z = cosP * rz;
      verts.push(x, y, z);
      uvs.push(u * (isOvershirt ? 1.8 : 1), 1 - v);
      skinIndices.push(0, 1, 2, 0);
      skinWeights.push(w0, w1, w2, 0);
    }
  }

  for (let iy = 0; iy < segsY; iy++) {
    for (let ir = 0; ir < segsR; ir++) {
      const a = iy * (segsR + 1) + ir;
      const b = a + (segsR + 1);
      const c = b + 1;
      const d = a + 1;
      indices.push(a, d, b, d, c, b);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(skinIndices, 4));
  geo.setAttribute('skinWeight', new THREE.Float32BufferAttribute(skinWeights, 4));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Graceful 2-Bone Skinned Anatomical Neck (Bone 0 = chest y=0, Bone 1 = head y=0.130, z=0.012)
 */
function buildAnatomicalNeckCollarGeo(isGirl: boolean): THREE.BufferGeometry {
  const segsY = 24;
  const segsR = 32;
  const verts: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const skinIndices: number[] = [];
  const skinWeights: number[] = [];

  const yMin = -0.018;
  const yMax = 0.116;
  const baseRx = isGirl ? 0.064 : 0.084;
  const baseRz = isGirl ? 0.042 : 0.052;
  const neckRx = isGirl ? 0.0225 : 0.0295;
  const neckRz = isGirl ? 0.0215 : 0.0275;

  for (let iy = 0; iy <= segsY; iy++) {
    const v = iy / segsY;
    const y = yMin + (yMax - yMin) * v;

    const rawW = (y - 0.014) / 0.084;
    const cw = Math.max(0, Math.min(1, rawW));
    const wHead = cw * cw * (3 - 2 * cw);
    const wChest = 1 - wHead;

    let rx: number;
    let rz: number;
    if (y < 0.036) {
      const u = Math.max(0, (y - yMin) / (0.036 - yMin));
      const s = u * u * (3 - 2 * u);
      rx = baseRx * (1 - s) + neckRx * s;
      rz = baseRz * (1 - s) + neckRz * s;
    } else if (y < 0.096) {
      const u = (y - 0.036) / (0.096 - 0.036);
      const midPinch = Math.sin(u * Math.PI) * 0.0014;
      rx = neckRx - midPinch;
      rz = neckRz - midPinch * 0.8 + u * 0.0022;
    } else {
      const u = (y - 0.096) / (yMax - 0.096);
      const s = u * u * (3 - 2 * u);
      rx = neckRx + s * (isGirl ? 0.0055 : 0.008);
      rz = neckRz + 0.0022 + s * (isGirl ? 0.007 : 0.0095);
    }

    const centerZ = Math.max(0, (y - 0.006) / 0.116) * 0.011;

    for (let ir = 0; ir <= segsR; ir++) {
      const u = ir / segsR;
      const phi = u * Math.PI * 2;
      const sinP = Math.sin(phi);
      const cosP = Math.cos(phi);

      const x = sinP * rx;
      let z = centerZ + cosP * rz;

      if (cosP > 0.25 && y > -0.006 && y < 0.034) {
        const notchFactor = Math.exp(-Math.pow(sinP / 0.22, 2) - Math.pow((y - 0.014) / 0.011, 2));
        z -= notchFactor * (isGirl ? 0.0046 : 0.0054);

        const clavFactor =
          Math.exp(-Math.pow((Math.abs(sinP) - 0.56) / 0.28, 2) - Math.pow((y - 0.009) / 0.008, 2)) *
          Math.max(0, cosP);
        z += clavFactor * (isGirl ? 0.0038 : 0.0044);
      }

      if (y > 0.018 && y < 0.098) {
        const ny = (y - 0.018) / (0.098 - 0.018);
        const targetPhi = 0.24 + ny * 0.88;
        const scmBand = Math.exp(-Math.pow((Math.abs(phi > Math.PI ? phi - Math.PI * 2 : phi) - targetPhi) / 0.24, 2));
        const env = Math.sin(ny * Math.PI);
        z += cosP * scmBand * env * (isGirl ? 0.0018 : 0.0025);
      }

      if (!isGirl && cosP > 0.75 && y > 0.048 && y < 0.074) {
        const adams = Math.exp(-Math.pow((y - 0.060) / 0.008, 2) - Math.pow(sinP / 0.25, 2));
        z += adams * 0.0024;
      }

      verts.push(x, y, z);
      uvs.push(u, v);
      skinIndices.push(0, 1, 0, 0);
      skinWeights.push(wChest, wHead, 0, 0);
    }
  }

  for (let iy = 0; iy < segsY; iy++) {
    for (let ir = 0; ir < segsR; ir++) {
      const a = iy * (segsR + 1) + ir;
      const b = a + (segsR + 1);
      const c = b + 1;
      const d = a + 1;
      indices.push(a, d, b, d, c, b);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(skinIndices, 4));
  geo.setAttribute('skinWeight', new THREE.Float32BufferAttribute(skinWeights, 4));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Refined Proportional Handsome Male & Pretty Female Movie Heads
 * (Balanced chin/jawline, clean neck clearance, attractive heart-oval & chiseled cuts)
 */
function buildMovieHeadGeo(isGirl: boolean, headR: number): THREE.SphereGeometry {
  const geo = new THREE.SphereGeometry(1, 72, 54);
  geo.rotateY(-Math.PI * 0.5);

  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);

    // Balanced, attractive head proportions (prevents chin dropping onto collarbones!)
    y *= isGirl ? 1.035 : 1.065;
    x *= isGirl ? 0.875 : 0.855;
    z *= isGirl ? 0.905 : 0.910;

    // Subtle temple framing for clean chiseled planes
    if (Math.abs(x) > 0.44 && y > -0.05 && y < 0.55) {
      const tPlane = Math.min(1, (Math.abs(x) - 0.44) / 0.42);
      x *= 1 - tPlane * (isGirl ? 0.040 : 0.068);
    }

    if (y < 0.08) {
      const u = Math.min(1, Math.max(0, -y / 1.06));
      const cheek = Math.exp(-Math.pow((u - 0.22) / 0.19, 2)) * (isGirl ? 0.062 : 0.028);
      const boyJawCorner = Math.exp(-Math.pow((u - 0.52) / 0.16, 2)) * 0.044;
      const jawTaper = isGirl
        ? 1 - Math.pow(u, 1.56) * 0.36
        : 1 - Math.pow(u, 1.46) * 0.35 + boyJawCorner;
      x *= jawTaper + cheek;

      if (!isGirl && z > 0.15 && u > 0.26 && u < 0.58 && Math.abs(x) > 0.26) {
        const hU = (u - 0.42) / 0.15;
        x *= 1 - Math.exp(-(hU * hU)) * 0.038;
      }

      // Lift bottom of chin cleanly so chin stays petite/proportional & exposes neck!
      if (u > 0.62) {
        const chinLift = Math.pow((u - 0.62) / 0.38, 1.8) * (isGirl ? 0.145 : 0.095);
        y += chinLift;
      }

      if (z > 0) {
        const chinFwd = Math.exp(-Math.pow((u - 0.72) / 0.16, 2)) * (isGirl ? 0.018 : 0.038);
        z *= 0.94 + chinFwd;
      } else {
        z *= 1 - u * 0.28;
      }
    }

    // Recessed Bilateral Orbital Eye Sockets + Brow Ridge
    if (z > 0.54 && y > -0.10 && y < 0.32 && Math.abs(x) > 0.10 && Math.abs(x) < 0.54) {
      const ex = (Math.abs(x) - 0.31) / 0.16;
      const ey = (y - 0.07) / 0.14;
      const socket = Math.exp(-(ex * ex + ey * ey));
      z -= socket * (isGirl ? 0.125 : 0.142);

      const by = (y - 0.220) / 0.068;
      const bx = (Math.abs(x) - 0.30) / 0.19;
      const brow = Math.exp(-(bx * bx + by * by));
      z += brow * (isGirl ? 0.028 : 0.052);
    }

    // Soft cheekbone highlight
    if (z > 0.48 && y > -0.22 && y < 0.02 && Math.abs(x) > 0.26 && Math.abs(x) < 0.62) {
      const cx = (Math.abs(x) - 0.40) / 0.16;
      const cy = (y - (-0.09)) / 0.10;
      z += Math.exp(-(cx * cx + cy * cy)) * (isGirl ? 0.044 : 0.032);
    }

    // Crisp Straight Sculpted 3D Nose Bridge, Tip & Wings
    if (z > 0.55 && y > -0.22 && y < 0.14 && Math.abs(x) < 0.17) {
      const ny = (y - (-0.13)) / 0.22;
      if (ny >= -0.42 && ny <= 1.05) {
        const prof = ny < 0 ? Math.max(0, 1 + ny * 2.15) : Math.pow(1 - ny * 0.58, 0.85);
        const ridge = Math.exp(-Math.pow(x / (isGirl ? 0.058 : 0.066), 2)) * prof * (isGirl ? 0.132 : 0.155);
        const wing =
          Math.exp(-Math.pow((y - (-0.132)) / 0.040, 2) - Math.pow((Math.abs(x) - 0.068) / 0.034, 2)) *
          (isGirl ? 0.026 : 0.036);
        z += ridge + wing;
      }
    }

    // Subtle Sculpted Upper/Lower Lip Volume aligned 1:1 with UV mouthY
    if (z > 0.52 && y < -0.22 && y > -0.44 && Math.abs(x) < 0.28) {
      const lx = x / (isGirl ? 0.155 : 0.168);
      const lyUpper = (y - (-0.312)) / 0.034;
      const lyLower = (y - (-0.358)) / 0.040;
      const upperPillow = Math.exp(-(lx * lx + lyUpper * lyUpper)) * (isGirl ? 0.062 : 0.052);
      const lowerPillow = Math.exp(-(lx * lx * 1.15 + lyLower * lyLower)) * (isGirl ? 0.068 : 0.056);
      z += upperPillow + lowerPillow;
    }

    pos.setXYZ(i, x * headR, y * headR, z * headR);
  }
  geo.computeVertexNormals();
  return geo;
}

function buildHairCapGeo(isGirl: boolean, headR: number): THREE.BufferGeometry {
  const segsU = 96;
  const segsV = 36;
  const verts: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const shellR = headR * 1.022;

  for (let iv = 0; iv <= segsV; iv++) {
    const v = iv / segsV;
    for (let iu = 0; iu <= segsU; iu++) {
      const u = iu / segsU;
      const phi = u * Math.PI * 2;
      const cosP = Math.cos(phi);
      const sinP = Math.sin(phi);

      const frontWeight = Math.max(0, cosP);
      const backWeight = Math.max(0, -cosP);
      const sideWeight = 1 - Math.abs(cosP);
      const maxTheta =
        frontWeight * (isGirl ? 0.24 : 0.22) * Math.PI +
        sideWeight * (isGirl ? 0.46 : 0.43) * Math.PI +
        backWeight * (isGirl ? 0.66 : 0.58) * Math.PI;

      const theta = v * maxTheta;
      const sinT = Math.sin(theta);
      const cosT = Math.cos(theta);

      const x = sinT * sinP * shellR * (isGirl ? 0.890 : 0.870);
      const y = cosT * shellR * (isGirl ? 1.050 : 1.080);
      const z = sinT * cosP * shellR * (cosP < 0 ? 0.94 : 0.91);

      verts.push(x, y, z);
      uvs.push(u * 2.5, v);
    }
  }

  for (let iv = 0; iv < segsV; iv++) {
    for (let iu = 0; iu < segsU; iu++) {
      const a = iv * (segsU + 1) + iu;
      const b = a + (segsU + 1);
      const c = b + 1;
      const d = a + 1;
      indices.push(a, b, d, b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Skinned Gravity-Draped Girl Back Hair Mantle
 */
function buildGirlSkinnedHairDrapeGeo(headR: number): THREE.BufferGeometry {
  const segsU = 96;
  const segsV = 44;
  const verts: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const skinIndices: number[] = [];
  const skinWeights: number[] = [];

  for (let iv = 0; iv <= segsV; iv++) {
    const v = iv / segsV;

    let w0 = 0;
    let w1 = 0;
    let w2 = 0;
    if (v < 0.48) {
      const t = v / 0.48;
      const s = t * t * (3 - 2 * t);
      w0 = 1 - s;
      w1 = s;
    } else {
      const t = (v - 0.48) / 0.52;
      const s = t * t * (3 - 2 * t);
      w1 = 1 - s;
      w2 = s;
    }

    for (let iu = 0; iu <= segsU; iu++) {
      const u = iu / segsU;
      const s = u * 2 - 1;
      const angle = s * Math.PI * 0.48;

      const edgeTaper = 1 - Math.abs(s) * 0.16 + Math.sin(u * Math.PI * 8) * 0.045;
      const yVert = headR * 0.48 - v * 0.265 * edgeTaper;

      const widthR = headR * (0.90 + Math.sin(v * Math.PI * 0.8) * 0.13);
      const depthBack = 0.052 + Math.sin(v * Math.PI) * 0.012;
      const lockRipple = Math.sin(u * Math.PI * 10 + v * 3.4) * 0.0024 * Math.sin(v * Math.PI);

      const x = Math.sin(angle) * widthR;
      const z = -headR * 0.20 - Math.cos(angle) * depthBack - lockRipple;

      verts.push(x, yVert, z);
      uvs.push(u * 2.8, v);
      skinIndices.push(0, 1, 2, 0);
      skinWeights.push(w0, w1, w2, 0);
    }
  }

  for (let iv = 0; iv < segsV; iv++) {
    for (let iu = 0; iu < segsU; iu++) {
      const a = iv * (segsU + 1) + iu;
      const b = a + (segsU + 1);
      const c = b + 1;
      const d = a + 1;
      indices.push(a, d, b, d, c, b);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(skinIndices, 4));
  geo.setAttribute('skinWeight', new THREE.Float32BufferAttribute(skinWeights, 4));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Boy's Close-Cropped Matte Fade Root Base (snug on tapered cranium — topped by 30+ 3D layered hair locks!)
 */
function buildBoyNaturalHairGeo(headR: number): THREE.BufferGeometry {
  const segsU = 46;
  const segsV = 18;
  const verts: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let iv = 0; iv <= segsV; iv++) {
    const v = iv / segsV;
    for (let iu = 0; iu <= segsU; iu++) {
      const u = iu / segsU;
      const phi = u * Math.PI * 2;
      const cosP = Math.cos(phi);
      const sinP = Math.sin(phi);

      const frontW = Math.max(0, cosP);
      const backW = Math.max(0, -cosP);
      const sideW = 1 - Math.abs(cosP);
      const maxTheta =
        frontW * (0.26 + Math.sin(u * Math.PI * 5) * 0.018) * Math.PI +
        sideW * 0.43 * Math.PI +
        backW * 0.59 * Math.PI;

      const theta = v * maxTheta;
      const sinT = Math.sin(theta);
      const cosT = Math.cos(theta);

      const strandMicro = Math.sin(phi * 14 + v * 6) * 0.0009 * Math.sin(v * Math.PI);
      const rBase = headR * 1.015 + strandMicro;

      const x = sinT * sinP * rBase * 0.865;
      const y = cosT * rBase * 1.078;
      const z = sinT * cosP * rBase * (cosP < 0 ? 0.92 : 0.905);

      verts.push(x, y, z);
      uvs.push(u * 2.6, v);
    }
  }

  for (let iv = 0; iv < segsV; iv++) {
    for (let iu = 0; iu < segsU; iu++) {
      const a = iv * (segsU + 1) + iu;
      const b = a + (segsU + 1);
      const c = b + 1;
      const d = a + 1;
      indices.push(a, b, d, b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

// ============================================================================
// ANATOMICAL 3D HANDS (CARPAL WRIST BRIDGE + SCULPTED PALM + 5 FINGERS & NAILS)
// ============================================================================

/**
 * Sculpted anatomical trapezoidal palm (narrow carpal wrist widening to metacarpal knuckle arch,
 * cupped inner palmar hollow + contoured dorsal hand + side bevel).
 */
function buildAnatomicalPalmGeo(scale: number, sideSign: -1 | 1): THREE.BufferGeometry {
  const segsY = 12;
  const segsR = 22;
  const verts: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const palmH = 0.0325 * scale;
  const wWrist = 0.0112 * scale;
  const wKnuckle = 0.0156 * scale;
  const tWrist = 0.0072 * scale;
  const tMid = 0.0078 * scale;
  const tKnuckle = 0.0060 * scale;

  for (let iy = 0; iy <= segsY; iy++) {
    const v = iy / segsY; // 0 = wrist carpal crease, 1 = knuckle ridge
    const y = v * palmH;

    // Gentle trapezoidal flair from wrist to knuckles
    const s = v * v * (3 - 2 * v);
    const rx = wWrist + (wKnuckle - wWrist) * s;
    const rz = v < 0.5 ? tWrist + (tMid - tWrist) * (v * 2) : tMid + (tKnuckle - tMid) * ((v - 0.5) * 2);

    // Slight slanted knuckle ridge (index higher than pinky)
    const archTilt = v > 0.6 ? (v - 0.6) * 0.0028 * scale : 0;

    for (let ir = 0; ir <= segsR; ir++) {
      const u = ir / segsR;
      const phi = u * Math.PI * 2;
      const sinP = Math.sin(phi);
      const cosP = Math.cos(phi);

      const x = sinP * rx;
      // Square off edges gently (superellipse feel) + slight inner palm cup (cosP > 0 is palm side)
      const boxBlend = Math.pow(Math.abs(cosP), 0.78) * Math.sign(cosP);
      const cup = cosP > 0 ? -Math.exp(-Math.pow(sinP / 0.55, 2)) * Math.sin(v * Math.PI) * 0.0018 * scale : 0;
      const z = boxBlend * rz + cup;
      const yFinal = y + sinP * sideSign * archTilt;

      verts.push(x, yFinal, z);
      uvs.push(u, v);
    }
  }

  for (let iy = 0; iy < segsY; iy++) {
    for (let ir = 0; ir < segsR; ir++) {
      const a = iy * (segsR + 1) + ir;
      const b = a + (segsR + 1);
      const c = b + 1;
      const d = a + 1;
      indices.push(a, d, b, d, c, b);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

interface FingerRig3D {
  root: THREE.Group;
  midPivot: THREE.Group;
  distalPivot: THREE.Group;
  baseSpread: number;
  restCurl: number;
}

interface HandRig3D {
  root: THREE.Group;
  wristPivot: THREE.Group;
  thumb: FingerRig3D;
  fingers: FingerRig3D[];
}

function createFingerRig(
  skinMat: THREE.Material,
  nailMat: THREE.Material,
  len1: number,
  len2: number,
  len3: number,
  rBase: number,
  baseSpread: number,
  restCurl: number
): FingerRig3D {
  const root = new THREE.Group();
  const rMid = rBase * 0.85;
  const rDip = rBase * 0.71;
  const rTip = rBase * 0.54;

  // Knuckle joint cap
  root.add(new THREE.Mesh(new THREE.SphereGeometry(rBase * 1.02, 8, 6), skinMat));
  const ph1 = new THREE.Mesh(buildSculptedLimbSegmentGeo(rBase, (rBase + rMid) * 0.5, rMid, 0.5, 10), skinMat);
  ph1.scale.set(1, len1, 0.92);
  ph1.castShadow = true;
  root.add(ph1);

  const midPivot = new THREE.Group();
  midPivot.position.set(0, len1, 0);
  root.add(midPivot);

  midPivot.add(new THREE.Mesh(new THREE.SphereGeometry(rMid * 0.98, 7, 6), skinMat));
  const ph2 = new THREE.Mesh(buildSculptedLimbSegmentGeo(rMid, (rMid + rDip) * 0.5, rDip, 0.5, 10), skinMat);
  ph2.scale.set(1, len2, 0.90);
  ph2.castShadow = true;
  midPivot.add(ph2);

  const distalPivot = new THREE.Group();
  distalPivot.position.set(0, len2, 0);
  midPivot.add(distalPivot);

  distalPivot.add(new THREE.Mesh(new THREE.SphereGeometry(rDip * 0.98, 7, 6), skinMat));
  const ph3 = new THREE.Mesh(buildSculptedLimbSegmentGeo(rDip, (rDip + rTip) * 0.5, rTip, 0.5, 10), skinMat);
  ph3.scale.set(1, len3, 0.88);
  ph3.castShadow = true;
  distalPivot.add(ph3);

  const tipCap = new THREE.Mesh(new THREE.SphereGeometry(rTip, 7, 6), skinMat);
  tipCap.scale.set(1, 0.9, 0.85);
  tipCap.position.set(0, len3, 0);
  distalPivot.add(tipCap);

  // Distinct curved oval fingernail plate on dorsal (-Z) distal tip so hand front vs back is crystal clear!
  const nailGeo = new THREE.SphereGeometry(rDip * 0.82, 10, 8);
  nailGeo.scale(0.96, 1.38, 0.24);
  const nail = new THREE.Mesh(nailGeo, nailMat);
  nail.position.set(0, len3 * 0.64, -rDip * 0.80);
  distalPivot.add(nail);

  return { root, midPivot, distalPivot, baseSpread, restCurl };
}

function createHandRig(
  isGirl: boolean,
  side: 'L' | 'R',
  skinMat: THREE.Material,
  handPalmMat: THREE.Material,
  nailMat: THREE.Material
): HandRig3D {
  const root = new THREE.Group();
  const wristPivot = new THREE.Group();
  wristPivot.rotation.order = 'YXZ';
  root.add(wristPivot);

  const s = isGirl ? 1.24 : 1.34;
  // Corrected anatomical hand chirality so BOTH Left & Right thumbs sit on radial side & point naturally forward!
  const mx: -1 | 1 = side === 'L' ? 1 : -1;

  // Seamless wrist bridge sleeve-to-hand
  const wristBridgeGeo = new THREE.SphereGeometry(0.0115 * s, 12, 10);
  wristBridgeGeo.scale(1.06, 0.88, 0.68);
  const wristBridge = new THREE.Mesh(wristBridgeGeo, skinMat);
  wristBridge.position.set(0, 0.0, 0);
  wristPivot.add(wristBridge);

  // Anatomical sculpted palm WITH palmar creases (+Z) vs dorsal tendons (-Z) texture!
  const palmMesh = new THREE.Mesh(buildAnatomicalPalmGeo(s, mx), handPalmMat);
  palmMesh.castShadow = true;
  wristPivot.add(palmMesh);

  // Sculpted palmar thenar & hypothenar heel cushions (+Z side) + 4 dorsal MCP knuckle domes (-Z side)
  const thenarGeo = new THREE.SphereGeometry(0.0086 * s, 10, 8);
  thenarGeo.scale(0.92, 1.38, 0.72);
  const thenar = new THREE.Mesh(thenarGeo, handPalmMat);
  thenar.position.set(0.0085 * s * mx, 0.0135 * s, 0.0040 * s);
  thenar.rotation.z = -0.34 * mx;
  wristPivot.add(thenar);

  const hypoGeo = new THREE.SphereGeometry(0.0068 * s, 10, 8);
  hypoGeo.scale(0.82, 1.45, 0.68);
  const hypothenar = new THREE.Mesh(hypoGeo, handPalmMat);
  hypothenar.position.set(-0.0088 * s * mx, 0.0150 * s, 0.0038 * s);
  wristPivot.add(hypothenar);

  const thumb = createFingerRig(
    skinMat,
    nailMat,
    0.0120 * s,
    0.0098 * s,
    0.0076 * s,
    0.0036 * s,
    0.58 * mx,
    0.34
  );
  thumb.root.position.set(0.0128 * s * mx, 0.0125 * s, 0.0044 * s);
  thumb.root.rotation.order = 'YXZ';
  thumb.root.rotation.set(0.32, 0.28 * mx, -0.58 * mx);
  wristPivot.add(thumb.root);

  // Anatomically proportioned Index, Middle, Ring, Pinky across curved knuckle arch
  const fingerSpecs = [
    { x: 0.0112, y: 0.0320, z: 0.0005, l1: 0.0145, l2: 0.0108, l3: 0.0088, r: 0.0033, spread: -0.09, curl: 0.24 },
    { x: 0.0038, y: 0.0338, z: -0.0004, l1: 0.0164, l2: 0.0122, l3: 0.0096, r: 0.0034, spread: -0.01, curl: 0.34 },
    { x: -0.0036, y: 0.0322, z: 0.0002, l1: 0.0148, l2: 0.0108, l3: 0.0088, r: 0.0032, spread: 0.08, curl: 0.44 },
    { x: -0.0108, y: 0.0294, z: 0.0012, l1: 0.0116, l2: 0.0086, l3: 0.0074, r: 0.0027, spread: 0.19, curl: 0.54 },
  ];

  const fingers: FingerRig3D[] = fingerSpecs.map((f) => {
    // Dorsal MCP knuckle dome on the back (-Z) of the hand so back vs palm is unmistakable!
    const knuckleDome = new THREE.Mesh(new THREE.SphereGeometry(f.r * 1.18, 8, 6), skinMat);
    knuckleDome.scale.set(1.0, 0.85, 0.72);
    knuckleDome.position.set(f.x * s * mx, (f.y - 0.0015) * s, -0.0046 * s);
    wristPivot.add(knuckleDome);

    const fg = createFingerRig(
      skinMat,
      nailMat,
      f.l1 * s,
      f.l2 * s,
      f.l3 * s,
      f.r * s,
      f.spread * mx,
      f.curl
    );
    fg.root.position.set(f.x * s * mx, f.y * s, f.z * s);
    wristPivot.add(fg.root);
    return fg;
  });

  return { root, wristPivot, thumb, fingers };
}

/**
 * Multi-Part Sculpted Realistic 3D Sneakers (flush bottom at y = -0.034)
 */
function createSneakerRig(
  upperMat: THREE.Material,
  soleMat: THREE.Material,
  accentMat: THREE.Material,
  laceMat: THREE.Material
): THREE.Group {
  const foot = new THREE.Group();
  const drop = 0.034;

  // 1) Low-cut padded collar & ankle opening (reveals crisp sculpted ankle above sneaker!)
  const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.0195, 0.0225, 0.016, 18), upperMat);
  cuff.position.set(0, -0.011, 0);
  cuff.castShadow = true;
  foot.add(cuff);

  // Accent padded collar lip
  const collarLip = new THREE.Mesh(new THREE.TorusGeometry(0.0195, 0.0036, 8, 18), accentMat);
  collarLip.rotation.x = Math.PI * 0.5;
  collarLip.position.set(0, -0.003, 0.002);
  foot.add(collarLip);

  // 2) Contoured main shoe quarter & vamp
  const bodyGeo = new THREE.CapsuleGeometry(0.0215, 0.056, 12, 20);
  bodyGeo.rotateX(Math.PI * 0.5);
  bodyGeo.scale(1.04, 0.72, 1.0);
  const body = new THREE.Mesh(bodyGeo, upperMat);
  body.position.set(0, -drop + 0.0175, 0.027);
  body.castShadow = true;
  foot.add(body);

  // 3) Rounded sculpted front toe box
  const toeGeo = new THREE.SphereGeometry(0.022, 16, 12);
  toeGeo.scale(1.03, 0.56, 1.18);
  const toe = new THREE.Mesh(toeGeo, upperMat);
  toe.position.set(0, -drop + 0.0135, 0.059);
  toe.castShadow = true;
  foot.add(toe);

  // 4) Heel counter stabilizer & side trim
  const heelGeo = new THREE.CylinderGeometry(0.023, 0.0235, 0.022, 16, 1, false, Math.PI * 0.65, Math.PI * 0.70);
  const heelCounter = new THREE.Mesh(heelGeo, accentMat);
  heelCounter.position.set(0, -drop + 0.018, 0.001);
  foot.add(heelCounter);

  // 5) Tongue + 3 sculpted sneaker lace bars across instep
  const tongue = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.016, 0.012), upperMat);
  tongue.position.set(0, -drop + 0.030, 0.022);
  tongue.rotation.x = 0.55;
  foot.add(tongue);

  for (let i = 0; i < 3; i++) {
    const lace = new THREE.Mesh(new THREE.CylinderGeometry(0.0021, 0.0021, 0.024, 8), laceMat);
    lace.rotation.z = Math.PI * 0.5;
    lace.position.set(0, -drop + 0.027 - i * 0.0032, 0.028 + i * 0.0095);
    foot.add(lace);
  }

  // 6) Crisp cushioned rubber midsole + flat textured outsole flush at -drop
  const midsoleGeo = new THREE.CapsuleGeometry(0.0232, 0.062, 8, 18);
  midsoleGeo.rotateX(Math.PI * 0.5);
  midsoleGeo.scale(1.06, 0.25, 1.04);
  const midsole = new THREE.Mesh(midsoleGeo, soleMat);
  midsole.position.set(0, -drop + 0.0072, 0.031);
  foot.add(midsole);

  const outsoleGeo = new THREE.CapsuleGeometry(0.0236, 0.063, 6, 18);
  outsoleGeo.rotateX(Math.PI * 0.5);
  outsoleGeo.scale(1.07, 0.14, 1.05);
  const outsole = new THREE.Mesh(outsoleGeo, accentMat);
  outsole.position.set(0, -drop + 0.0028, 0.031);
  foot.add(outsole);

  return foot;
}

// ============================================================================
// FULL PIXAR / DISNEY PBR 3D DANCER RIG ASSEMBLY
// ============================================================================

interface SkinnedLimbPair {
  bone0: THREE.Bone;
  bone1: THREE.Bone;
  L1: number;
  L2: number;
}

interface DancerRig3D {
  role: 'boy' | 'girl';
  root: THREE.Group;
  pelvisBone: THREE.Bone;
  waistBone: THREE.Bone;
  chestBone: THREE.Bone;
  neckChestBone: THREE.Bone;
  neckHeadBone: THREE.Bone;
  pelvisGroup: THREE.Group;
  chestGroup: THREE.Group;
  headGroup: THREE.Group;
  eyelidL: THREE.Mesh;
  eyelidR: THREE.Mesh;
  eyebrowL: THREE.Mesh;
  eyebrowR: THREE.Mesh;
  mouthMoodAccent: THREE.Mesh;
  hairHeadBone?: THREE.Bone;
  hairUpperBackBone?: THREE.Bone;
  hairMidBackBone?: THREE.Bone;
  girlHairStrands?: THREE.Group[];
  boyHairGroup?: THREE.Group;

  armL: SkinnedLimbPair;
  armR: SkinnedLimbPair;
  pantsBones: {
    pelvis: THREE.Bone;
    thighL: THREE.Bone;
    calfL: THREE.Bone;
    thighR: THREE.Bone;
    calfR: THREE.Bone;
    L1: number;
    L2: number;
  };

  handL: HandRig3D;
  handR: HandRig3D;
  footL: THREE.Group;
  footR: THREE.Group;

  hairInit: boolean;
  prevHeadPos: THREE.Vector3;
  prevYaw: number;
  headVel: THREE.Vector3;
  yawVel: number;
  hairSwayZ: number;
  hairSwayZVel: number;
  hairLiftX: number;
  hairLiftXVel: number;
}

function createArmWithSleeveRig(
  parent: THREE.Group,
  L1: number,
  L2: number,
  isGirl: boolean,
  sleeveMat: THREE.Material,
  skinMat: THREE.Material
): SkinnedLimbPair {
  const bone0 = new THREE.Bone();
  bone0.position.set(0, 0, 0);
  const bone1 = new THREE.Bone();
  bone1.position.set(0, L1, 0);
  parent.add(bone0);
  parent.add(bone1);
  bone0.updateMatrixWorld(true);
  bone1.updateMatrixWorld(true);
  const skeleton = new THREE.Skeleton([bone0, bone1]);

  const sleeveEnd = isGirl ? L1 + 0.038 : L1 * 0.72;
  const sleeveGeo = buildSleeveOrForearmSkinnedGeo(
    -0.048,
    sleeveEnd,
    L1,
    (y, u) => {
      const cap = y < 0 ? Math.max(0.08, Math.sqrt(Math.max(0.01, 1 - Math.pow(y / -0.048, 2)))) : 1;
      if (isGirl) {
        const deltoid = y < 0.024 ? 0.005 * (1 - Math.max(0, y) / 0.024) : 0;
        const r = (0.0265 + deltoid - u * 0.0045) * cap;
        return { rx: r, rz: r * 1.04 };
      } else {
        // Slim tailored rolled sleeve (matches athletic arm cleanly without parka puffiness!)
        const deltoid = y < 0.028 ? 0.0042 * (1 - Math.max(0, y) / 0.028) : 0;
        const cuffRoll = u > 0.86 ? 0.0018 : 0;
        const r = (0.0280 + deltoid + cuffRoll - u * 0.0015) * cap;
        return { rx: r, rz: r * 1.02 };
      }
    }
  );
  const sleeveMesh = new THREE.SkinnedMesh(sleeveGeo, sleeveMat);
  sleeveMesh.castShadow = true;
  sleeveMesh.frustumCulled = false;
  parent.add(sleeveMesh);
  sleeveMesh.bind(skeleton);

  const armSkinStart = isGirl ? L1 + 0.022 : L1 * 0.58;
  const forearmGeo = buildSleeveOrForearmSkinnedGeo(
    armSkinStart,
    L1 + L2 + 0.006,
    L1,
    (y) => {
      const t = Math.min(1, (y - armSkinStart) / (L1 + L2 - armSkinStart));
      const rTop = isGirl ? 0.0185 : 0.0245;
      const rWrist = isGirl ? 0.0112 : 0.0142;
      const r = rTop + (rWrist - rTop) * (t * t * (3 - 2 * t));
      return { rx: r, rz: r * 0.92 };
    }
  );
  const forearmMesh = new THREE.SkinnedMesh(forearmGeo, skinMat);
  forearmMesh.castShadow = true;
  forearmMesh.frustumCulled = false;
  parent.add(forearmMesh);
  forearmMesh.bind(skeleton);

  return { bone0, bone1, L1, L2 };
}

function createDancerRig3D(role: 'boy' | 'girl', maxAnisotropy: number): DancerRig3D {
  const isGirl = role === 'girl';
  const root = new THREE.Group();

  // Pixar/Disney Animated Film PBR Skin (natural matte skin warmth, zero shiny plastic glare)
  const faceTex = createMovieFaceTexture(isGirl);
  faceTex.anisotropy = maxAnisotropy;
  const headSkinMat = new THREE.MeshPhysicalMaterial({
    map: faceTex,
    roughness: 0.62,
    metalness: 0.0,
    sheen: 0.28,
    sheenRoughness: 0.72,
    sheenColor: new THREE.Color(isGirl ? 0xffb8a0 : 0xf0a082),
    clearcoat: 0.02,
    clearcoatRoughness: 0.80,
  });

  const bodySkinMat = new THREE.MeshPhysicalMaterial({
    color: isGirl ? 0xefaf8f : 0xd6906d,
    roughness: 0.62,
    metalness: 0.0,
    sheen: 0.26,
    sheenRoughness: 0.72,
    sheenColor: new THREE.Color(isGirl ? 0xffb8a0 : 0xe89878),
    clearcoat: 0.02,
    clearcoatRoughness: 0.80,
  });

  const handPalmTex = createHandSkinTexture(isGirl);
  handPalmTex.anisotropy = maxAnisotropy;
  const handPalmMat = new THREE.MeshPhysicalMaterial({
    map: handPalmTex,
    roughness: 0.58,
    metalness: 0.0,
    sheen: 0.26,
    sheenRoughness: 0.70,
    sheenColor: new THREE.Color(isGirl ? 0xffb8a0 : 0xe89878),
  });

  const nailMat = new THREE.MeshStandardMaterial({
    color: isGirl ? 0xfcf2ec : 0xf6e6dc,
    roughness: 0.26,
    metalness: 0.0,
  });

  // Matte-Silk Multi-Tonal Hair Fiber Material (BumpMap + RoughnessMap + AlphaCutout -> ZERO plastic shine!)
  const { colorMap: hairColorMap, alphaMap: hairAlphaMap, bumpMap: hairBumpMap, roughnessMap: hairRoughnessMap } =
    createRealisticHairMaps(isGirl);
  hairColorMap.anisotropy = maxAnisotropy;
  hairAlphaMap.anisotropy = maxAnisotropy;
  hairBumpMap.anisotropy = maxAnisotropy;
  hairRoughnessMap.anisotropy = maxAnisotropy;

  const hairScalpMat = new THREE.MeshPhysicalMaterial({
    map: hairColorMap,
    bumpMap: hairBumpMap,
    bumpScale: isGirl ? 0.0048 : 0.0056,
    roughnessMap: hairRoughnessMap,
    roughness: isGirl ? 0.70 : 0.88,
    metalness: 0.0,
    anisotropy: isGirl ? 0.54 : 0.14,
    sheen: isGirl ? 0.30 : 0.10,
    sheenRoughness: isGirl ? 0.58 : 0.78,
    sheenColor: new THREE.Color(isGirl ? 0x6b4e40 : 0x3b2d26),
  });

  const hairStrandMat = new THREE.MeshPhysicalMaterial({
    map: hairColorMap,
    alphaMap: hairAlphaMap,
    transparent: true,
    alphaTest: 0.10,
    bumpMap: hairBumpMap,
    bumpScale: isGirl ? 0.0054 : 0.0062,
    roughnessMap: hairRoughnessMap,
    roughness: isGirl ? 0.64 : 0.76,
    metalness: 0.0,
    anisotropy: isGirl ? 0.58 : 0.34,
    sheen: isGirl ? 0.34 : 0.16,
    sheenRoughness: isGirl ? 0.56 : 0.72,
    sheenColor: new THREE.Color(isGirl ? 0x7a5949 : 0x45352c),
    side: THREE.DoubleSide,
  });

  const browMat = new THREE.MeshStandardMaterial({
    color: 0x1b1414,
    roughness: 0.68,
  });

  const girlTopTex = createHoodieClothTexture();
  girlTopTex.anisotropy = maxAnisotropy;
  const girlTopMat = new THREE.MeshPhysicalMaterial({
    map: girlTopTex,
    roughness: 0.72,
    sheen: 0.45,
    sheenRoughness: 0.55,
    sheenColor: new THREE.Color(0xffb48a),
    side: THREE.DoubleSide,
  });

  const shirtTex = createPinstripeShirtTexture();
  shirtTex.anisotropy = maxAnisotropy;
  const boyOvershirtMat = new THREE.MeshPhysicalMaterial({
    map: shirtTex,
    roughness: 0.74,
    sheen: 0.38,
    sheenRoughness: 0.62,
    sheenColor: new THREE.Color(0xb8bed4),
    side: THREE.DoubleSide,
  });

  const boyInnerTeeMat = new THREE.MeshPhysicalMaterial({
    color: 0x1b2334,
    roughness: 0.82,
    sheen: 0.28,
  });

  const jeansTex = createDenimJeansTexture(isGirl);
  jeansTex.anisotropy = maxAnisotropy;
  const jeansMat = new THREE.MeshStandardMaterial({
    map: jeansTex,
    roughness: 0.86,
    metalness: 0.02,
  });

  const beltMat = new THREE.MeshStandardMaterial({
    color: isGirl ? 0x764328 : 0x3b251b,
    roughness: 0.42,
    metalness: 0.06,
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xf0be5c,
    roughness: 0.25,
    metalness: 0.85,
  });
  const sneakerUpperMat = new THREE.MeshStandardMaterial({
    color: 0xf7f4ef,
    roughness: 0.38,
    metalness: 0.02,
  });
  const sneakerSoleMat = new THREE.MeshStandardMaterial({
    color: 0xd9d4cd,
    roughness: 0.78,
  });
  const sneakerAccentMat = new THREE.MeshStandardMaterial({
    color: isGirl ? 0xe26d35 : 0x324d82,
    roughness: 0.45,
  });
  const sneakerLaceMat = new THREE.MeshStandardMaterial({
    color: 0xfaf8f5,
    roughness: 0.72,
  });

  // Spine 3-Bone Articulated Skeleton (Pelvis + WaistMid + Chest) so Waist Bends & Reads Naturally!
  const pelvisBone = new THREE.Bone();
  pelvisBone.rotation.order = 'YXZ';
  pelvisBone.position.set(0, 0, 0);
  const waistBone = new THREE.Bone();
  waistBone.rotation.order = 'YXZ';
  waistBone.position.set(0, 0.122, 0);
  const chestBone = new THREE.Bone();
  chestBone.rotation.order = 'YXZ';
  chestBone.position.set(0, 0.230, 0);
  root.add(pelvisBone, waistBone, chestBone);
  pelvisBone.updateMatrixWorld(true);
  waistBone.updateMatrixWorld(true);
  chestBone.updateMatrixWorld(true);
  const torsoSkeleton = new THREE.Skeleton([pelvisBone, waistBone, chestBone]);

  const pelvisGroup = new THREE.Group();
  pelvisGroup.rotation.order = 'YXZ';
  root.add(pelvisGroup);
  const chestGroup = new THREE.Group();
  chestGroup.rotation.order = 'YXZ';
  root.add(chestGroup);

  const shoulderCapMat = isGirl ? girlTopMat : boyOvershirtMat;
  for (const s of [-1, 1]) {
    const socketGeo = new THREE.SphereGeometry(isGirl ? 0.0265 : 0.0285, 16, 14);
    socketGeo.scale(1.02, 0.96, 1.00);
    const socketMesh = new THREE.Mesh(socketGeo, shoulderCapMat);
    socketMesh.position.set(s * (isGirl ? 0.062 : 0.086), 0.008, 0);
    socketMesh.castShadow = true;
    chestGroup.add(socketMesh);
  }

  if (isGirl) {
    const girlSkinTorso = new THREE.SkinnedMesh(buildGirlAttractiveTorsoSkinGeo(), bodySkinMat);
    girlSkinTorso.castShadow = true;
    girlSkinTorso.frustumCulled = false;
    root.add(girlSkinTorso);
    girlSkinTorso.bind(torsoSkeleton);

    const croppedTop = new THREE.SkinnedMesh(buildGirlCroppedTopGeo(), girlTopMat);
    croppedTop.castShadow = true;
    croppedTop.frustumCulled = false;
    root.add(croppedTop);
    croppedTop.bind(torsoSkeleton);
  } else {
    // Tucked inner tee ending cleanly inside jeans waistband (yMin=0.066 < yWaist=0.082)
    const innerTee = new THREE.SkinnedMesh(buildBoyAthleticTopGeo(0.066, 0.278, false, 0), boyInnerTeeMat);
    innerTee.castShadow = true;
    innerTee.frustumCulled = false;
    root.add(innerTee);
    innerTee.bind(torsoSkeleton);

    // Tailored open overshirt ending cleanly just above the leather belt
    const overshirt = new THREE.SkinnedMesh(buildBoyAthleticTopGeo(0.088, 0.276, true, 0.50), boyOvershirtMat);
    overshirt.castShadow = true;
    overshirt.frustumCulled = false;
    root.add(overshirt);
    overshirt.bind(torsoSkeleton);

    const collarCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.036, 0.028, 0.032),
      new THREE.Vector3(-0.040, 0.040, -0.008),
      new THREE.Vector3(0, 0.046, -0.034),
      new THREE.Vector3(0.040, 0.040, -0.008),
      new THREE.Vector3(0.036, 0.028, 0.032),
    ]);
    const lapel = new THREE.Mesh(
      buildTaperedCurveGeo(collarCurve, (t) => 0.0072 * (0.65 + 0.35 * Math.sin(t * Math.PI)), 18, 8),
      boyOvershirtMat
    );
    chestGroup.add(lapel);
  }

  // Sculpted 3D Denim Waistband + Contrasting Leather Belt + Loops + Sleek Metallic Buckle
  const wY = 0.080;
  const wRx = isGirl ? 0.0530 : 0.0640;
  const wRzF = isGirl ? 0.0360 : 0.0410;
  const wRzRatio = isGirl ? 0.69 : 0.65;

  const waistbandGeo = new THREE.CylinderGeometry(wRx + 0.0010, wRx + 0.0018, 0.0150, 32);
  waistbandGeo.scale(1.0, 1.0, wRzRatio);
  const waistbandMesh = new THREE.Mesh(waistbandGeo, jeansMat);
  waistbandMesh.position.set(0, wY - 0.0070, 0);
  pelvisGroup.add(waistbandMesh);

  const beltGeo = new THREE.CylinderGeometry(wRx + 0.0020, wRx + 0.0026, isGirl ? 0.0095 : 0.0110, 32);
  beltGeo.scale(1.0, 1.0, wRzRatio);
  const beltMesh = new THREE.Mesh(beltGeo, beltMat);
  beltMesh.position.set(0, wY - 0.0070, 0);
  pelvisGroup.add(beltMesh);

  // 5 3D Denim Belt Loops gripping neatly over the leather belt
  const loopMat = new THREE.MeshStandardMaterial({
    color: isGirl ? 0x3b6096 : 0x263d6b,
    roughness: 0.85,
  });
  for (const ang of [0.38, -0.38, 1.48, -1.48, Math.PI]) {
    const loop = new THREE.Mesh(new THREE.BoxGeometry(0.0038, 0.0135, 0.0032), loopMat);
    loop.position.set(Math.sin(ang) * (wRx + 0.0022), wY - 0.0070, Math.cos(ang) * (wRx * wRzRatio + 0.0022));
    loop.rotation.y = ang;
    pelvisGroup.add(loop);
  }

  // Sleek slim metallic belt buckle flush against center front waistband
  const buckle = new THREE.Mesh(
    new THREE.BoxGeometry(0.0125, isGirl ? 0.0095 : 0.0110, 0.0026),
    isGirl ? goldMat : sneakerSoleMat
  );
  buckle.position.set(0, wY - 0.0070, wRzF + 0.0022);
  pelvisGroup.add(buckle);

  // Clean Seamless 5-Bone Jeans with proportional human length & bare sculpted ankles
  const hipW = isGirl ? 0.0375 : 0.0385;
  const legL1 = 0.160;
  const legL2 = 0.115;

  const bPelvis = new THREE.Bone();
  bPelvis.position.set(0, 0, 0);
  const bThighL = new THREE.Bone();
  bThighL.position.set(-hipW, -0.016, 0);
  bThighL.rotation.x = Math.PI;
  const bCalfL = new THREE.Bone();
  bCalfL.position.set(-hipW, -0.016 - legL1, 0);
  bCalfL.rotation.x = Math.PI;
  const bThighR = new THREE.Bone();
  bThighR.position.set(hipW, -0.016, 0);
  bThighR.rotation.x = Math.PI;
  const bCalfR = new THREE.Bone();
  bCalfR.position.set(hipW, -0.016 - legL1, 0);
  bCalfR.rotation.x = Math.PI;

  root.add(bPelvis, bThighL, bCalfL, bThighR, bCalfR);
  bPelvis.updateMatrixWorld(true);
  bThighL.updateMatrixWorld(true);
  bCalfL.updateMatrixWorld(true);
  bThighR.updateMatrixWorld(true);
  bCalfR.updateMatrixWorld(true);
  const legSkeleton = new THREE.Skeleton([bPelvis, bThighL, bCalfL, bThighR, bCalfR]);

  const jeansGeo = buildCleanSeamlessJeansGeo(hipW, legL1, legL2, isGirl);
  const jeansMesh = new THREE.SkinnedMesh(jeansGeo, jeansMat);
  jeansMesh.castShadow = true;
  jeansMesh.frustumCulled = false;
  root.add(jeansMesh);
  jeansMesh.bind(legSkeleton);

  const bareAnkleMesh = new THREE.SkinnedMesh(buildBareAnkleGeo(hipW, legL1, legL2, isGirl), bodySkinMat);
  bareAnkleMesh.castShadow = true;
  bareAnkleMesh.frustumCulled = false;
  root.add(bareAnkleMesh);
  bareAnkleMesh.bind(legSkeleton);

  const pantsBones = {
    pelvis: bPelvis,
    thighL: bThighL,
    calfL: bCalfL,
    thighR: bThighR,
    calfR: bCalfR,
    L1: legL1,
    L2: legL2,
  };

  // Graceful 2-Bone Skinned Anatomical Neck, SCM Cords, Clavicle & Trapezius Bridge
  const neckChestBone = new THREE.Bone();
  neckChestBone.rotation.order = 'YXZ';
  neckChestBone.position.set(0, 0, 0);
  const neckHeadBone = new THREE.Bone();
  neckHeadBone.rotation.order = 'YXZ';
  neckHeadBone.position.set(0, 0.130, 0.012);
  root.add(neckChestBone, neckHeadBone);
  neckChestBone.updateMatrixWorld(true);
  neckHeadBone.updateMatrixWorld(true);

  const neckCollarMesh = new THREE.SkinnedMesh(buildAnatomicalNeckCollarGeo(isGirl), bodySkinMat);
  neckCollarMesh.castShadow = true;
  neckCollarMesh.frustumCulled = false;
  root.add(neckCollarMesh);
  neckCollarMesh.bind(new THREE.Skeleton([neckChestBone, neckHeadBone]));

  const headGroup = new THREE.Group();
  root.add(headGroup);

  const headR = isGirl ? 0.075 : 0.0765;
  const headMesh = new THREE.Mesh(buildMovieHeadGeo(isGirl, headR), headSkinMat);
  headMesh.castShadow = true;
  headGroup.add(headMesh);

  for (const s of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(headR * 0.135, 12, 10), bodySkinMat);
    ear.scale.set(0.34, 1.08, 0.60);
    ear.position.set(s * headR * 0.87, -headR * 0.05, -headR * 0.08);
    headGroup.add(ear);

    if (isGirl) {
      const hoop = new THREE.Mesh(new THREE.TorusGeometry(0.0055, 0.0014, 8, 16), goldMat);
      hoop.rotation.y = Math.PI * 0.5;
      hoop.position.set(s * headR * 0.89, -headR * 0.18, -headR * 0.07);
      headGroup.add(hoop);
    }
  }

  // Glossy Animated-Movie 3D Eyes Seated Deep Inside Sculpted Orbital Sockets + Lower Lid Rim!
  const eyeTex = createMovieEyeTexture(isGirl);
  eyeTex.anisotropy = maxAnisotropy;
  const eyeMat = new THREE.MeshPhysicalMaterial({
    map: eyeTex,
    roughness: 0.05,
    metalness: 0.0,
    clearcoat: 1.0,
    clearcoatRoughness: 0.03,
  });

  const eyeSep = headR * (isGirl ? 0.305 : 0.300);
  const eyeY = headR * 0.068;
  const eyeZ = headR * 0.675;
  const eyeR = headR * (isGirl ? 0.168 : 0.152);

  const lashMat = new THREE.MeshStandardMaterial({ color: 0x161214, roughness: 0.52 });

  const makeEye = (s: number) => {
    const eyeBall = new THREE.Mesh(new THREE.SphereGeometry(eyeR, 22, 18), eyeMat);
    eyeBall.rotation.y = -Math.PI * 0.5 + s * 0.10;
    eyeBall.scale.set(isGirl ? 1.02 : 1.04, isGirl ? 1.05 : 0.88, 0.72);
    eyeBall.position.set(s * eyeSep, eyeY, eyeZ);
    headGroup.add(eyeBall);

    // 3D Upper Eyelid
    const lidGeo = new THREE.SphereGeometry(eyeR * 1.07, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.52);
    const lid = new THREE.Mesh(lidGeo, bodySkinMat);
    lid.scale.set(isGirl ? 1.02 : 1.04, isGirl ? 1.05 : 0.88, 0.74);
    lid.position.set(s * eyeSep, eyeY, eyeZ);
    lid.rotation.order = 'YXZ';
    lid.rotation.set(-0.98, s * 0.10, -s * 0.06);
    headGroup.add(lid);

    // 3D Lower Eyelid Rim cradling the bottom eyeball margin organically
    const lowerLidCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-eyeR * 0.88, -eyeR * 0.10, eyeR * 0.52),
      new THREE.Vector3(0, -eyeR * 0.50, eyeR * 0.68),
      new THREE.Vector3(eyeR * 0.90, -eyeR * 0.08, eyeR * 0.50),
    ]);
    const lowerLid = new THREE.Mesh(
      buildTaperedCurveGeo(
        lowerLidCurve,
        (t) => eyeR * 0.11 * (0.4 + 0.6 * Math.sin(t * Math.PI)),
        12,
        6
      ),
      bodySkinMat
    );
    lowerLid.position.set(s * eyeSep, eyeY, eyeZ);
    lowerLid.rotation.y = s * 0.10;
    headGroup.add(lowerLid);

    // Subtle 3D Upper Eyelash Rim
    const lashCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-eyeR * 0.92, eyeR * 0.12, eyeR * 0.58),
      new THREE.Vector3(0, eyeR * 0.52, eyeR * 0.76),
      new THREE.Vector3(eyeR * 0.96, eyeR * 0.16, eyeR * 0.54),
    ]);
    const lash = new THREE.Mesh(
      buildTaperedCurveGeo(
        lashCurve,
        (t) => eyeR * (isGirl ? 0.095 : 0.065) * (0.5 + 0.5 * Math.sin(t * Math.PI)),
        12,
        6
      ),
      lashMat
    );
    lash.position.set(s * eyeSep, eyeY, eyeZ);
    lash.rotation.y = s * 0.10;
    headGroup.add(lash);

    return { lid };
  };

  const eyeL = makeEye(-1);
  const eyeRData = makeEye(1);

  // Expressive Outward-Resting 3D Sculpted Eyebrows (sits cleanly proud on top of brow ridge skin!)
  const makeBrow = (s: number) => {
    const browCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-s * headR * 0.150, -headR * 0.008, headR * 0.072),
      new THREE.Vector3(s * headR * 0.015, headR * (isGirl ? 0.032 : 0.020), headR * 0.092),
      new THREE.Vector3(s * headR * 0.165, -headR * 0.006, headR * 0.016),
    ]);
    const browMesh = new THREE.Mesh(
      buildTaperedCurveGeo(
        browCurve,
        (t) => headR * (isGirl ? 0.026 : 0.044) * (1 - t * 0.42),
        14,
        6
      ),
      browMat
    );
    browMesh.scale.z = 0.58;
    browMesh.position.set(s * eyeSep, headR * (isGirl ? 0.238 : 0.222), headR * 0.835);
    headGroup.add(browMesh);
    return browMesh;
  };
  const eyebrowL = makeBrow(-1);
  const eyebrowR = makeBrow(1);

  // Ultra-subtle flush lip-parting mood curve (never clips or distorts sculpted Cupid's bow!)
  const mouthCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-headR * 0.088, headR * 0.009, 0),
    new THREE.Vector3(0, -headR * 0.006, headR * 0.009),
    new THREE.Vector3(headR * 0.088, headR * 0.009, 0),
  ]);
  const mouthMoodAccent = new THREE.Mesh(
    buildTaperedCurveGeo(mouthCurve, (t) => headR * 0.0045 * Math.sin(t * Math.PI), 10, 6),
    new THREE.MeshStandardMaterial({
      color: isGirl ? 0x8f343c : 0x70392e,
      roughness: 0.56,
      transparent: true,
      opacity: 0.24,
    })
  );
  mouthMoodAccent.position.set(0, -headR * 0.340, headR * 0.896);
  headGroup.add(mouthMoodAccent);

  // --- REALISTIC GRAVITY-DRAPED FIBER HAIR (ZERO PLASTIC HELMET / ZERO UMBRELLA!) ---
  let hairHeadBone: THREE.Bone | undefined;
  let hairUpperBackBone: THREE.Bone | undefined;
  let hairMidBackBone: THREE.Bone | undefined;
  let girlHairStrands: THREE.Group[] | undefined;
  let boyHairGroup: THREE.Group | undefined;

  if (isGirl) {
    const scalpCap = new THREE.Mesh(buildHairCapGeo(true, headR), hairScalpMat);
    scalpCap.castShadow = true;
    headGroup.add(scalpCap);

    // Subtle delicate center-parted temple wisps embedded seamlessly inside scalp
    const wispDefs = [
      { x: -0.006, y: 0.062, z: 0.050, tipX: -0.060, tipY: -0.036, tipZ: 0.048, w: 0.015 },
      { x: 0.006, y: 0.062, z: 0.050, tipX: 0.060, tipY: -0.036, tipZ: 0.048, w: 0.015 },
      { x: -0.016, y: 0.058, z: 0.044, tipX: -0.064, tipY: -0.050, tipZ: 0.034, w: 0.013 },
      { x: 0.016, y: 0.058, z: 0.044, tipX: 0.064, tipY: -0.050, tipZ: 0.034, w: 0.013 },
      { x: -0.004, y: 0.064, z: 0.051, tipX: -0.016, tipY: 0.028, tipZ: 0.066, w: 0.008 },
      { x: 0.004, y: 0.064, z: 0.051, tipX: 0.015, tipY: 0.030, tipZ: 0.067, w: 0.008 },
    ];
    for (const wd of wispDefs) {
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(wd.x, wd.y, wd.z),
        new THREE.Vector3((wd.x + wd.tipX) * 0.52, (wd.y + wd.tipY) * 0.56, Math.max(wd.z, wd.tipZ) + 0.006),
        new THREE.Vector3(wd.tipX, wd.tipY, wd.tipZ),
      ]);
      const strand = new THREE.Mesh(
        buildHairStrandBladeGeo(
          curve,
          (t) => wd.w * (1 - Math.pow(t, 1.65) * 0.88),
          (t) => wd.w * 0.22 * (1 - t * 0.80),
          12
        ),
        hairStrandMat
      );
      headGroup.add(strand);
    }

    // 3-Bone Skinned Back Hair Drape (Head -> Upper Back -> Mid Back) — hangs naturally DOWN with gravity!
    hairHeadBone = new THREE.Bone();
    hairHeadBone.rotation.order = 'YXZ';
    hairHeadBone.position.set(0, 0, 0);
    hairUpperBackBone = new THREE.Bone();
    hairUpperBackBone.rotation.order = 'YXZ';
    hairUpperBackBone.position.set(0, -0.108, -0.014);
    hairMidBackBone = new THREE.Bone();
    hairMidBackBone.rotation.order = 'YXZ';
    hairMidBackBone.position.set(0, -0.216, -0.022);
    root.add(hairHeadBone, hairUpperBackBone, hairMidBackBone);
    hairHeadBone.updateMatrixWorld(true);
    hairUpperBackBone.updateMatrixWorld(true);
    hairMidBackBone.updateMatrixWorld(true);

    const hairDrapeMesh = new THREE.SkinnedMesh(buildGirlSkinnedHairDrapeGeo(headR), hairStrandMat);
    hairDrapeMesh.castShadow = true;
    hairDrapeMesh.frustumCulled = false;
    root.add(hairDrapeMesh);
    hairDrapeMesh.bind(new THREE.Skeleton([hairHeadBone, hairUpperBackBone, hairMidBackBone]));

    // 10 Lush Face-Framing & Shoulder-Cascading Silk Locks (recessed cleanly into 1.035 crown, zero gap!)
    girlHairStrands = [];
    for (const side of [-1, 1] as const) {
      const addFrontLock = (
        anchor: [number, number, number],
        pts: [number, number, number][],
        maxW: number,
        maxTh: number
      ) => {
        const pivot = new THREE.Group();
        pivot.position.set(anchor[0], anchor[1], anchor[2]);
        const curve = new THREE.CatmullRomCurve3(pts.map(([x, y, z]) => new THREE.Vector3(x, y, z)));
        const mesh = new THREE.Mesh(
          buildHairStrandBladeGeo(
            curve,
            (t) => maxW * (0.90 + Math.sin(t * Math.PI * 0.65) * 0.18) * (1 - Math.pow(t, 1.72) * 0.86),
            (t) => maxTh * (1 - t * 0.72),
            16
          ),
          hairStrandMat
        );
        mesh.castShadow = true;
        pivot.add(mesh);
        headGroup.add(pivot);
        girlHairStrands!.push(pivot);
      };

      addFrontLock(
        [side * headR * 0.26, headR * 0.84, headR * 0.14],
        [
          [0, 0, 0],
          [side * headR * 0.56, -headR * 0.26, headR * 0.09],
          [side * headR * 0.65, -headR * 0.96, headR * 0.10],
          [side * headR * 0.52, -headR * 1.85, headR * 0.16],
        ],
        0.0185,
        0.0044
      );
      addFrontLock(
        [side * headR * 0.32, headR * 0.80, -headR * 0.06],
        [
          [0, 0, 0],
          [side * headR * 0.56, -headR * 0.30, -headR * 0.02],
          [side * headR * 0.60, -headR * 1.08, -headR * 0.06],
          [side * headR * 0.44, -headR * 2.02, -headR * 0.14],
        ],
        0.0195,
        0.0046
      );
      addFrontLock(
        [side * headR * 0.38, headR * 0.62, headR * 0.34],
        [
          [0, 0, 0],
          [side * headR * 0.40, -headR * 0.28, headR * 0.16],
          [side * headR * 0.32, -headR * 0.84, headR * 0.20],
          [side * headR * 0.22, -headR * 1.34, headR * 0.16],
        ],
        0.0115,
        0.0032
      );
      addFrontLock(
        [side * headR * 0.24, headR * 0.76, -headR * 0.36],
        [
          [0, 0, 0],
          [side * headR * 0.38, -headR * 0.45, -headR * 0.26],
          [side * headR * 0.30, -headR * 1.35, -headR * 0.34],
          [side * headR * 0.22, -headR * 2.35, -headR * 0.28],
        ],
        0.021,
        0.0046
      );
      addFrontLock(
        [side * headR * 0.10, headR * 0.80, -headR * 0.50],
        [
          [0, 0, 0],
          [side * headR * 0.16, -headR * 0.52, -headR * 0.28],
          [side * headR * 0.12, -headR * 1.48, -headR * 0.36],
          [side * headR * 0.08, -headR * 2.48, -headR * 0.30],
        ],
        0.022,
        0.0046
      );
    }
  } else {
    boyHairGroup = new THREE.Group();
    headGroup.add(boyHairGroup);

    const boyHairCap = new THREE.Mesh(buildBoyNaturalHairGeo(headR), hairScalpMat);
    boyHairCap.castShadow = true;
    boyHairGroup.add(boyHairCap);

    // 32 Sculpted 3D Layered Feathered Hair Locks (Swept Crown Quiff + Side Waves + Tapered Temples + Occipital Back -> ZERO plastic cap!)
    const addBoyLock = (pts: [number, number, number][], w: number, thRatio = 0.26, segs = 10) => {
      const curve = new THREE.CatmullRomCurve3(pts.map(([x, y, z]) => new THREE.Vector3(x, y, z)));
      const lock = new THREE.Mesh(
        buildHairStrandBladeGeo(
          curve,
          (t) => w * (0.72 + Math.sin(t * Math.PI * 0.78) * 0.34) * (1 - Math.pow(t, 1.55) * 0.84),
          (t) => w * thRatio * (1 - t * 0.72),
          segs
        ),
        hairStrandMat
      );
      lock.castShadow = true;
      boyHairGroup!.add(lock);
    };

    // 1) Textured swept-up front & upper crown quiff locks (seated snugly on 1.065 crown!)
    const quiffSpecs: [number, number, number, number, number, number, number, number, number, number][] = [
      [-0.032, 0.062, 0.018, -0.018, 0.087, 0.044, -0.004, 0.058, 0.064, 0.015],
      [-0.020, 0.066, 0.022, -0.002, 0.089, 0.048, 0.012, 0.056, 0.066, 0.016],
      [-0.006, 0.068, 0.024, 0.012, 0.089, 0.048, 0.024, 0.052, 0.064, 0.016],
      [0.008, 0.067, 0.022, 0.025, 0.086, 0.044, 0.036, 0.048, 0.059, 0.015],
      [0.022, 0.064, 0.018, 0.038, 0.081, 0.038, 0.046, 0.042, 0.051, 0.014],
      [-0.042, 0.058, 0.012, -0.036, 0.077, 0.034, -0.026, 0.050, 0.057, 0.014],
      [-0.026, 0.071, 0.004, -0.008, 0.089, 0.026, 0.014, 0.075, 0.052, 0.016],
      [-0.010, 0.075, -0.006, 0.010, 0.089, 0.018, 0.028, 0.071, 0.044, 0.016],
      [0.006, 0.074, -0.008, 0.024, 0.085, 0.014, 0.040, 0.065, 0.036, 0.015],
      [-0.038, 0.067, -0.006, -0.022, 0.083, 0.014, -0.006, 0.077, 0.038, 0.015],
      [-0.016, 0.058, 0.036, -0.004, 0.068, 0.058, 0.006, 0.041, 0.068, 0.012],
      [0.002, 0.058, 0.038, 0.015, 0.067, 0.058, 0.022, 0.040, 0.065, 0.012],
    ];
    for (const [x0, y0, z0, x1, y1, z1, x2, y2, z2, w] of quiffSpecs) {
      addBoyLock([[x0, y0, z0], [x1, y1, z1], [x2, y2, z2]], w, 0.28, 10);
    }

    // 2) Swept side crown waves + tapered temple sideburns
    for (const s of [-1, 1] as const) {
      addBoyLock([[s * 0.026, 0.069, -0.012], [s * 0.052, 0.060, -0.008], [s * 0.063, 0.032, -0.006]], 0.015, 0.25, 9);
      addBoyLock([[s * 0.030, 0.063, 0.008], [s * 0.055, 0.052, 0.012], [s * 0.064, 0.022, 0.012]], 0.014, 0.25, 9);
      addBoyLock([[s * 0.036, 0.055, 0.022], [s * 0.058, 0.042, 0.024], [s * 0.063, 0.012, 0.022]], 0.013, 0.24, 9);
      addBoyLock([[s * 0.048, 0.037, 0.024], [s * 0.062, 0.018, 0.022], [s * 0.062, -0.006, 0.016]], 0.010, 0.24, 8);
      addBoyLock([[s * 0.034, 0.061, -0.030], [s * 0.056, 0.042, -0.032], [s * 0.060, 0.012, -0.030]], 0.014, 0.24, 9);
    }

    // 3) Layered occipital & nape crown hair locks so 360-degree spins show natural cut hair from behind
    const backOffsets = [-0.038, -0.022, -0.006, 0.008, 0.024, 0.038];
    for (let i = 0; i < backOffsets.length; i++) {
      const bx = backOffsets[i];
      const curveOut = 1 - Math.abs(bx) * 6;
      addBoyLock(
        [
          [bx * 0.55, 0.075, -0.024 * curveOut],
          [bx * 0.92, 0.055, -0.058 * curveOut - 0.010],
          [bx * 0.96, 0.014, -0.064 * curveOut - 0.010],
        ],
        0.016,
        0.26,
        10
      );
      if (i % 2 === 0) {
        addBoyLock(
          [
            [bx * 0.72, 0.046, -0.048 * curveOut - 0.008],
            [bx * 0.88, 0.018, -0.066 * curveOut - 0.008],
            [bx * 0.84, -0.018, -0.062 * curveOut - 0.006],
          ],
          0.015,
          0.24,
          9
        );
      }
    }
  }

  // Sleeved Arms + Anatomical Hands + Sculpted Multi-Part Sneakers
  const armL1 = 0.135;
  const armL2 = 0.125;
  const sleeveMat = isGirl ? girlTopMat : boyOvershirtMat;

  const armL = createArmWithSleeveRig(root, armL1, armL2, isGirl, sleeveMat, bodySkinMat);
  const armR = createArmWithSleeveRig(root, armL1, armL2, isGirl, sleeveMat, bodySkinMat);

  const handL = createHandRig(isGirl, 'L', bodySkinMat, handPalmMat, nailMat);
  root.add(handL.root);
  const handR = createHandRig(isGirl, 'R', bodySkinMat, handPalmMat, nailMat);
  root.add(handR.root);

  if (isGirl) {
    for (const h of [handL, handR]) {
      const bangle = new THREE.Mesh(new THREE.TorusGeometry(0.0155, 0.0018, 8, 18), goldMat);
      bangle.rotation.x = Math.PI * 0.5;
      bangle.position.set(0, -0.004, 0);
      h.root.add(bangle);
    }
  }

  const footL = createSneakerRig(sneakerUpperMat, sneakerSoleMat, sneakerAccentMat, sneakerLaceMat);
  const footR = createSneakerRig(sneakerUpperMat, sneakerSoleMat, sneakerAccentMat, sneakerLaceMat);
  root.add(footL, footR);

  return {
    role,
    root,
    pelvisBone,
    waistBone,
    chestBone,
    neckChestBone,
    neckHeadBone,
    pelvisGroup,
    chestGroup,
    headGroup,
    eyelidL: eyeL.lid,
    eyelidR: eyeRData.lid,
    eyebrowL,
    eyebrowR,
    mouthMoodAccent,
    hairHeadBone,
    hairUpperBackBone,
    hairMidBackBone,
    girlHairStrands,
    boyHairGroup,
    armL,
    armR,
    pantsBones,
    handL,
    handR,
    footL,
    footR,
    hairInit: false,
    prevHeadPos: new THREE.Vector3(),
    prevYaw: 0,
    headVel: new THREE.Vector3(),
    yawVel: 0,
    hairSwayZ: 0,
    hairSwayZVel: 0,
    hairLiftX: 0,
    hairLiftXVel: 0,
  };
}

// ============================================================================
// GOLDEN-HOUR PBR SUNSET PARK STREET ENVIRONMENT (NO CARTOON OUTLINES)
// ============================================================================

function buildGoldenHourPbrEnvironment(scene: THREE.Scene, maxAnisotropy: number) {
  const skyTex = createSunsetSkyTexture();
  skyTex.anisotropy = maxAnisotropy;
  const skyGeo = new THREE.CylinderGeometry(8.5, 8.5, 6.4, 48, 1, true, Math.PI * 0.35, Math.PI * 1.3);
  const skyMat = new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide });
  const skyMesh = new THREE.Mesh(skyGeo, skyMat);
  skyMesh.position.set(0, 2.2, 0.2);
  scene.add(skyMesh);

  const roadTex = createSunsetRoadTexture();
  roadTex.anisotropy = maxAnisotropy;
  const roadMat = new THREE.MeshStandardMaterial({
    map: roadTex,
    roughness: 0.88,
    metalness: 0.02,
  });
  const roadFloor = new THREE.Mesh(new THREE.PlaneGeometry(14, 7.5), roadMat);
  roadFloor.rotation.x = -Math.PI * 0.5;
  roadFloor.position.set(0, 0, 0.6);
  roadFloor.receiveShadow = true;
  scene.add(roadFloor);

  const stripeMat = new THREE.MeshStandardMaterial({ color: 0xf4dfb8, roughness: 0.78 });
  const stripe = new THREE.Mesh(new THREE.PlaneGeometry(12, 0.055), stripeMat);
  stripe.rotation.x = -Math.PI * 0.5;
  stripe.position.set(0, 0.002, 0.92);
  scene.add(stripe);

  const curbMat = new THREE.MeshStandardMaterial({ color: 0xb87636, roughness: 0.85 });
  const sidewalkMat = new THREE.MeshStandardMaterial({ color: 0xdca55a, roughness: 0.86 });
  const curb = new THREE.Mesh(new THREE.BoxGeometry(12, 0.08, 0.14), curbMat);
  curb.position.set(0, 0.04, -0.78);
  curb.receiveShadow = true;
  scene.add(curb);

  const sidewalk = new THREE.Mesh(new THREE.BoxGeometry(12, 0.075, 0.85), sidewalkMat);
  sidewalk.position.set(0, 0.038, -1.25);
  sidewalk.receiveShadow = true;
  scene.add(sidewalk);

  const bushMat = new THREE.MeshStandardMaterial({ color: 0x5c6838, roughness: 0.90 });
  const bushGroup = new THREE.Group();
  for (let i = -14; i <= 14; i++) {
    const bx = i * 0.34 + Math.sin(i * 2.1) * 0.06;
    const br = 0.22 + (Math.abs(i * 7) % 4) * 0.035;
    const puff = new THREE.Mesh(new THREE.SphereGeometry(br, 14, 12), bushMat);
    puff.scale.set(1.25, 0.88, 0.95);
    puff.position.set(bx, 0.16 + br * 0.45, -1.58 - (i % 2) * 0.12);
    bushGroup.add(puff);
  }
  scene.add(bushGroup);

  const treeMat = new THREE.MeshStandardMaterial({ color: 0x352c31, roughness: 0.92 });
  const treeGroup = new THREE.Group();
  const buildBranch = (pts: [number, number, number][], rBase: number, rTip: number) => {
    const curve = new THREE.CatmullRomCurve3(pts.map(([x, y, z]) => new THREE.Vector3(x, y, z)));
    const mesh = new THREE.Mesh(
      buildTaperedCurveGeo(curve, (t) => rBase * (1 - t) + rTip * t, 18, 8),
      treeMat
    );
    treeGroup.add(mesh);
  };

  buildBranch([[0.58, 0.05, -2.15], [0.55, 0.72, -2.10], [0.48, 1.38, -2.02], [0.38, 2.05, -1.96]], 0.12, 0.045);
  buildBranch([[0.50, 1.25, -2.04], [-0.15, 1.56, -1.98], [-0.95, 1.92, -1.92], [-1.75, 2.25, -1.88]], 0.045, 0.008);
  buildBranch([[0.46, 1.48, -2.00], [0.10, 1.85, -1.96], [-0.48, 2.24, -1.90], [-1.15, 2.55, -1.85]], 0.036, 0.006);
  buildBranch([[0.52, 1.30, -2.02], [1.05, 1.66, -1.96], [1.68, 2.02, -1.90], [2.25, 2.28, -1.86]], 0.042, 0.007);
  buildBranch([[0.44, 1.62, -1.98], [0.78, 2.05, -1.92], [1.22, 2.48, -1.86]], 0.030, 0.005);

  const twigs: [number, number, number][][] = [
    [[-0.20, 1.58, -1.98], [-0.45, 1.38, -1.96], [-0.88, 1.28, -1.94]],
    [[-0.55, 1.75, -1.95], [-0.92, 1.68, -1.92], [-1.38, 1.55, -1.90]],
    [[-0.12, 1.90, -1.95], [-0.30, 2.15, -1.92], [-0.60, 2.42, -1.88]],
    [[0.22, 1.72, -1.97], [-0.08, 1.98, -1.94], [-0.24, 2.30, -1.90]],
    [[0.92, 1.60, -1.97], [1.28, 1.45, -1.94], [1.75, 1.42, -1.92]],
    [[1.12, 1.72, -1.95], [1.45, 2.12, -1.90], [1.85, 2.42, -1.86]],
    [[-0.95, 1.92, -1.92], [-1.25, 2.22, -1.88], [-1.62, 2.48, -1.85]],
    [[-0.78, 1.45, -1.96], [-1.18, 1.24, -1.94], [-1.58, 1.12, -1.92]],
  ];
  for (const tw of twigs) {
    buildBranch(tw, 0.015, 0.003);
  }

  buildBranch([[-1.45, 0.05, -2.55], [-1.35, 0.95, -2.50], [-1.15, 1.78, -2.42]], 0.075, 0.025);
  buildBranch([[-1.30, 1.22, -2.48], [-0.72, 1.56, -2.42], [-0.25, 1.88, -2.38]], 0.026, 0.004);
  buildBranch([[-1.25, 1.45, -2.45], [-1.65, 1.88, -2.40], [-2.05, 2.15, -2.36]], 0.024, 0.004);

  scene.add(treeGroup);
}

// ============================================================================
// KINEMATIC RIG POSE APPLICATION (TWIST-FREE WRISTS + 8 FINGER POSES + EXPRESSIONS)
// ============================================================================

function placeJoint(mesh: THREE.Object3D, p: Vec3, offset: Vec3) {
  mesh.position.set(p.x + offset.x, p.y + offset.y, p.z + offset.z);
}

function alignBonePair(
  bone0: THREE.Bone,
  bone1: THREE.Bone,
  L1: number,
  L2: number,
  p0: Vec3,
  p1: Vec3,
  p2: Vec3,
  offset: Vec3,
  facingYaw: number
) {
  _vA.set(p0.x + offset.x, p0.y + offset.y, p0.z + offset.z);
  _vB.set(p1.x + offset.x, p1.y + offset.y, p1.z + offset.z);
  _vC.set(p2.x + offset.x, p2.y + offset.y, p2.z + offset.z);

  _vDir.subVectors(_vB, _vA);
  const len1 = _vDir.length();
  if (len1 > 0.0005) _vDir.divideScalar(len1);
  else _vDir.set(0, -1, 0);

  _vDir2.subVectors(_vC, _vB);
  const len2 = _vDir2.length();
  if (len2 > 0.0005) _vDir2.divideScalar(len2);
  else _vDir2.copy(_vDir);

  _vPole.crossVectors(_vDir, _vDir2);
  if (_vPole.lengthSq() < 0.0004) {
    _vPole.set(Math.cos(facingYaw), 0, -Math.sin(facingYaw));
  } else {
    _vPole.normalize();
    _vFwd.set(Math.cos(facingYaw), 0, -Math.sin(facingYaw));
    if (_vPole.dot(_vFwd) < 0) _vPole.negate();
  }

  _vAxisZ.crossVectors(_vPole, _vDir).normalize();
  _vAxisX.crossVectors(_vDir, _vAxisZ).normalize();
  _mRot.makeBasis(_vAxisX, _vDir, _vAxisZ);
  bone0.position.copy(_vA);
  bone0.quaternion.setFromRotationMatrix(_mRot);
  bone0.scale.set(1, Math.max(0.1, len1 / L1), 1);

  _vAxisZ.crossVectors(_vPole, _vDir2).normalize();
  _vAxisX.crossVectors(_vDir2, _vAxisZ).normalize();
  _mRot.makeBasis(_vAxisX, _vDir2, _vAxisZ);
  bone1.position.copy(_vB);
  bone1.quaternion.setFromRotationMatrix(_mRot);
  bone1.scale.set(1, Math.max(0.1, len2 / L2), 1);
}

/**
 * Twist-free Hand + 3-Axis Wrist Articulation + All 8 Realistic Finger Pose Shapes
 */
function updateHandRig(
  hand: HandRig3D,
  shoulder: Vec3,
  elbow: Vec3,
  wrist: Vec3,
  offset: Vec3,
  facingYaw: number,
  wristPitch: number,
  wristYaw: number,
  wristRoll: number,
  fingerPose: DanceFingerPose,
  mudraFallback: DancerSkeletonPose['handMudra'],
  tSec: number,
  isPlaying: boolean,
  sideSign: -1 | 1
) {
  _vA.set(shoulder.x + offset.x, shoulder.y + offset.y, shoulder.z + offset.z);
  _vB.set(elbow.x + offset.x, elbow.y + offset.y, elbow.z + offset.z);
  _vC.set(wrist.x + offset.x, wrist.y + offset.y, wrist.z + offset.z);

  // Forearm direction (Y axis of hand root)
  _vDir.subVectors(_vC, _vB);
  if (_vDir.lengthSq() < 0.0001) _vDir.set(0, -1, 0);
  else _vDir.normalize();

  // Flip-proof anatomical palm normal (+Z_hand): smoothly aligned toward dancer body inward + forward plane!
  const inwardX = Math.cos(facingYaw) * -sideSign;
  const inwardZ = -Math.sin(facingYaw) * -sideSign;
  const fwdX = Math.sin(facingYaw);
  const fwdZ = Math.cos(facingYaw);
  _vPole.set(inwardX * 0.78 + fwdX * 0.62, 0.14, inwardZ * 0.78 + fwdZ * 0.62);

  // Subtle natural influence from elbow flexion plane when well-conditioned (never flips 180 deg!)
  _vD.subVectors(_vB, _vA);
  if (_vD.lengthSq() > 0.0001) {
    _vD.normalize();
    _vRight.crossVectors(_vD, _vDir);
    if (_vRight.lengthSq() > 0.04) {
      _vRight.normalize();
      if (_vRight.dot(_vPole) < 0) _vRight.negate();
      _vPole.lerp(_vRight, 0.25);
    }
  }
  _vPole.normalize();

  // Orthonormal hand basis: +Y = forearm dir, +Z = inner palm normal, +X = Y x Z
  _vRight.crossVectors(_vDir, _vPole);
  if (_vRight.lengthSq() < 0.0004) _vRight.set(fwdX, 0, fwdZ);
  else _vRight.normalize();
  _vFwd.crossVectors(_vRight, _vDir).normalize();

  _mRot.makeBasis(_vRight, _vDir, _vFwd);
  hand.root.position.copy(_vC);
  hand.root.quaternion.setFromRotationMatrix(_mRot);

  // Apply natural 3-axis wrist flexion/extension, ulnar/radial tilt, & pronation/supination roll
  _eLocal.set(wristPitch, wristRoll * -sideSign, wristYaw * sideSign, 'YXZ');
  _qLocal.setFromEuler(_eLocal);
  hand.wristPivot.quaternion.copy(_qLocal);

  const liveWave = isPlaying ? 1.0 : 0.22;
  const resolvedPose: DanceFingerPose =
    fingerPose ||
    (mudraFallback === 'mudra'
      ? 'mudra'
      : mudraFallback === 'open_flare'
        ? 'open_flare'
        : mudraFallback === 'point'
          ? 'point'
          : mudraFallback === 'fist_groove'
            ? 'groove_curl'
            : 'relaxed');

  for (let i = 0; i < hand.fingers.length; i++) {
    const f = hand.fingers[i];
    const phase = tSec * 4.5 - i * 0.72 + (sideSign > 0 ? 0.55 : 0);
    const wave = Math.sin(phase) * (0.28 + i * 0.045) * liveWave;
    const flutter = Math.cos(tSec * 2.7 - i * 0.52) * 0.07 * liveWave;
    let spread = f.baseSpread + Math.sin(tSec * 2.3 - i * 0.48) * 0.065 * liveWave;
    let mcpCurl = f.restCurl * 0.52 + wave * 0.75;
    let pipCurl = f.restCurl * 0.68 + wave * 0.92;
    let dipCurl = f.restCurl * 0.55 + wave * 0.72;

    if (resolvedPose === 'lotus') {
      // Flowing Indian Alapadma lotus blossom fan with living staggered finger ripples
      spread = f.baseSpread * 1.85 + Math.sin(phase * 0.7) * 0.08 * liveWave;
      mcpCurl = 0.06 + i * 0.20 + wave * 0.78;
      pipCurl = 0.08 + i * 0.26 + wave * 0.90;
      dipCurl = 0.06 + i * 0.20 + flutter;
    } else if (resolvedPose === 'mudra') {
      if (i === 0) {
        spread = -0.02 * sideSign;
        mcpCurl = 0.54 + wave * 0.28;
        pipCurl = 0.68 + wave * 0.34;
        dipCurl = 0.50 + wave * 0.24;
      } else {
        spread = f.baseSpread * 1.55 + Math.sin(phase * 0.8) * 0.07 * liveWave;
        mcpCurl = 0.08 + i * 0.14 + wave * 0.72;
        pipCurl = 0.12 + i * 0.18 + wave * 0.85;
        dipCurl = 0.09 + i * 0.14 + flutter;
      }
    } else if (resolvedPose === 'ballad_reach') {
      spread = f.baseSpread * 1.35 + Math.sin(phase * 0.6) * 0.06 * liveWave;
      mcpCurl = 0.12 + i * 0.08 + wave * 0.78;
      pipCurl = 0.18 + i * 0.10 + wave * 0.92;
      dipCurl = 0.12 + i * 0.08 + wave * 0.68;
    } else if (resolvedPose === 'heart_tender') {
      spread = f.baseSpread * 0.62 + flutter * 0.5;
      mcpCurl = 0.32 + i * 0.10 + wave * 0.56;
      pipCurl = 0.46 + i * 0.12 + wave * 0.68;
      dipCurl = 0.34 + i * 0.10 + wave * 0.50;
    } else if (resolvedPose === 'open_flare') {
      spread = f.baseSpread * 1.72 + Math.sin(phase * 0.8) * 0.09 * liveWave;
      mcpCurl = 0.08 + i * 0.05 + wave * 0.76;
      pipCurl = 0.12 + i * 0.06 + wave * 0.88;
      dipCurl = 0.08 + i * 0.05 + wave * 0.64;
    } else if (resolvedPose === 'point') {
      if (i === 0) {
        spread = flutter * 0.45;
        mcpCurl = 0.05 + Math.abs(wave) * 0.35;
        pipCurl = 0.06 + Math.abs(wave) * 0.42;
        dipCurl = 0.04 + Math.abs(wave) * 0.32;
      } else {
        spread *= 0.25;
        mcpCurl = 0.84 + wave * 0.48;
        pipCurl = 1.12 + wave * 0.55;
        dipCurl = 0.86 + wave * 0.42;
      }
    } else if (resolvedPose === 'groove_curl') {
      spread = f.baseSpread * 0.35 + flutter * 0.6;
      mcpCurl = 0.76 + wave * 0.68;
      pipCurl = 1.04 + wave * 0.78;
      dipCurl = 0.80 + wave * 0.60;
    }

    f.root.rotation.z = -spread;
    f.root.rotation.x = Math.max(-0.08, mcpCurl);
    f.midPivot.rotation.x = Math.max(0.02, pipCurl);
    f.distalPivot.rotation.x = Math.max(0.02, dipCurl);
  }

  const thumbWave = Math.sin(tSec * 3.8 + (sideSign > 0 ? 0.85 : 0)) * 0.24 * liveWave;
  const thumbOppose = Math.cos(tSec * 2.9) * 0.12 * liveWave;
  const tCurlBase =
    resolvedPose === 'groove_curl'
      ? 0.78
      : resolvedPose === 'mudra'
        ? 0.62
        : resolvedPose === 'lotus' || resolvedPose === 'open_flare'
          ? 0.14
          : resolvedPose === 'ballad_reach'
            ? 0.22
            : 0.34;
  const tCurl = Math.max(0.04, tCurlBase + thumbWave);
  hand.thumb.root.rotation.x = 0.22 + tCurl * 0.52;
  hand.thumb.root.rotation.z = (sideSign === 1 ? -0.42 : 0.42) + thumbOppose * sideSign;
  hand.thumb.midPivot.rotation.x = tCurl * 0.64;
  hand.thumb.distalPivot.rotation.x = tCurl * 0.50;
}

const _shAnchorScratch: Vec3 = { x: 0, y: 0, z: 0 };

function updateDancerRig3D(
  rig: DancerRig3D,
  pose: DancerSkeletonPose,
  offset: Vec3,
  tSec: number,
  dt: number,
  isPlaying: boolean
) {
  placeJoint(rig.pelvisBone, pose.pelvis, offset);
  // Dynamic hip tilt (maja dola) derived from hipL/hipR height difference so waist & hips articulate vividly!
  const hipRoll = Math.max(-0.22, Math.min(0.22, (pose.hipR.y - pose.hipL.y) * 5.2));
  rig.pelvisBone.rotation.set(
    pose.torsoLeanZ * 0.16,
    pose.facingYaw,
    -pose.torsoLeanX * 0.18 + hipRoll
  );
  placeJoint(rig.pelvisGroup, pose.pelvis, offset);
  rig.pelvisGroup.rotation.copy(rig.pelvisBone.rotation);

  // WaistMid articulates natural human waist bend smoothly between Pelvis and Chest!
  placeJoint(rig.waistBone, pose.waistMid, offset);
  rig.waistBone.rotation.set(
    pose.torsoLeanZ * 0.65,
    pose.facingYaw + pose.torsoTwist * 0.24,
    -pose.torsoLeanX * 0.60 - hipRoll * 0.35
  );

  placeJoint(rig.chestBone, pose.chest, offset);
  rig.chestBone.rotation.set(
    pose.torsoLeanZ,
    pose.facingYaw + pose.torsoTwist * 0.58,
    -pose.torsoLeanX * 0.75 - hipRoll * 0.22
  );
  placeJoint(rig.chestGroup, pose.chest, offset);
  rig.chestGroup.rotation.copy(rig.chestBone.rotation);

  placeJoint(rig.neckChestBone, pose.chest, offset);
  rig.neckChestBone.rotation.copy(rig.chestBone.rotation);

  placeJoint(rig.headGroup, pose.head, offset);
  rig.headGroup.rotation.order = 'YXZ';
  rig.headGroup.rotation.set(pose.headNod, pose.facingYaw, -pose.headTilt);

  placeJoint(rig.neckHeadBone, pose.head, offset);
  rig.neckHeadBone.rotation.copy(rig.headGroup.rotation);

  const emo: DanceEmotion = pose.emotion ?? 'romantic';
  const blinkCycle = (tSec * 0.85 + (rig.role === 'girl' ? 1.7 : 0.3)) % 3.8;
  const blinkAmt = blinkCycle > 3.66 ? Math.sin(((blinkCycle - 3.66) / 0.14) * Math.PI) : 0;
  const sadDroop = emo === 'sad' ? 0.12 : emo === 'romantic' ? 0.02 : 0.0;
  const lidAngle = -0.98 + sadDroop + blinkAmt * 0.96;
  rig.eyelidL.rotation.x = lidAngle;
  rig.eyelidR.rotation.x = lidAngle;

  // Inner eyebrow lifts warmly (+roll on L, -roll on R) so sad/romantic expressions look gentle instead of angry!
  const browRoll = emo === 'sad' ? 0.14 : emo === 'romantic' ? 0.04 : emo === 'energetic' ? 0.03 : 0;
  const browYOffset = emo === 'sad' ? -0.0010 : emo === 'joyful' ? 0.0022 : 0;
  const headR = rig.role === 'girl' ? 0.075 : 0.0765;
  const browBaseY = headR * (rig.role === 'girl' ? 0.238 : 0.222);
  rig.eyebrowL.rotation.z = browRoll;
  rig.eyebrowR.rotation.z = -browRoll;
  rig.eyebrowL.position.y = browBaseY + browYOffset;
  rig.eyebrowR.position.y = browBaseY + browYOffset;

  const smileBias = Math.max(0, Math.min(1, pose.smileIntensity ?? 0.65));
  rig.mouthMoodAccent.scale.y = emo === 'sad' ? -0.35 : 0.30 + smileBias * 0.45;
  (rig.mouthMoodAccent.material as THREE.MeshStandardMaterial).opacity = emo === 'sad' ? 0.22 : 0.16 + smileBias * 0.12;

  // Flowing Gravity-Draped Skinned Hair Physics
  const safeDt = Math.min(0.045, Math.max(0.002, dt));
  _vA.copy(rig.headGroup.position);
  if (!rig.hairInit) {
    rig.hairInit = true;
    rig.prevHeadPos.copy(_vA);
    rig.prevYaw = pose.facingYaw;
    rig.headVel.set(0, 0, 0);
    rig.yawVel = 0;
  } else {
    rig.headVel.subVectors(_vA, rig.prevHeadPos).divideScalar(safeDt).clampLength(0, 4.5);
    const dYaw = Math.atan2(
      Math.sin(pose.facingYaw - rig.prevYaw),
      Math.cos(pose.facingYaw - rig.prevYaw)
    );
    const rawYawVel = Math.max(-12, Math.min(12, dYaw / safeDt));
    const smK = 1 - Math.exp(-safeDt * 12);
    rig.yawVel += (rawYawVel - rig.yawVel) * smK;
    rig.prevHeadPos.copy(_vA);
    rig.prevYaw = pose.facingYaw;
  }

  _qYaw.setFromAxisAngle(_vUp, -pose.facingYaw);
  _vMid.copy(rig.headVel).applyQuaternion(_qYaw);

  if (rig.boyHairGroup) {
    rig.boyHairGroup.rotation.x = Math.max(-0.02, Math.min(0.02, -_vMid.y * 0.025));
  }

  if (rig.hairHeadBone && rig.hairUpperBackBone && rig.hairMidBackBone) {
    const breeze = Math.sin(tSec * 2.0) * 0.045 + Math.sin(tSec * 3.5) * 0.025;
    const spinFlare = Math.min(0.28, Math.abs(rig.yawVel) * 0.032);
    const targetSwayZ =
      -_vMid.x * 0.24 - rig.yawVel * 0.045 + breeze + (isPlaying ? Math.sin(tSec * 2.8) * 0.038 : 0);
    const targetLiftX =
      0.04 +
      spinFlare * 0.45 +
      Math.max(-0.02, -_vMid.y * 0.14 + _vMid.z * 0.18) +
      (isPlaying ? Math.sin(tSec * 3.8) * 0.022 : 0.01);

    const accZ = (targetSwayZ - rig.hairSwayZ) * 56 - rig.hairSwayZVel * 8.2;
    rig.hairSwayZVel += accZ * safeDt;
    rig.hairSwayZ = Math.max(-0.42, Math.min(0.42, rig.hairSwayZ + rig.hairSwayZVel * safeDt));

    const accX = (targetLiftX - rig.hairLiftX) * 54 - rig.hairLiftXVel * 8.2;
    rig.hairLiftXVel += accX * safeDt;
    rig.hairLiftX = Math.max(0.0, Math.min(0.36, rig.hairLiftX + rig.hairLiftXVel * safeDt));

    rig.hairHeadBone.position.copy(rig.headGroup.position);
    rig.hairHeadBone.rotation.copy(rig.headGroup.rotation);

    const chestYaw = pose.facingYaw + pose.torsoTwist * 0.55;
    const sinC = Math.sin(chestYaw);
    const cosC = Math.cos(chestYaw);
    const backShift = 0.016 + rig.hairLiftX * 0.055;
    const sideShift = rig.hairSwayZ * 0.045;
    rig.hairUpperBackBone.position.set(
      pose.chest.x + offset.x - sinC * backShift + cosC * sideShift * 0.4,
      pose.chest.y + offset.y + 0.008,
      pose.chest.z + offset.z - cosC * backShift - sinC * sideShift * 0.4
    );
    rig.hairUpperBackBone.rotation.set(pose.torsoLeanZ * 0.8 + rig.hairLiftX * 0.25, chestYaw, rig.hairSwayZ * 0.35);

    rig.hairMidBackBone.position.set(
      pose.waistMid.x + offset.x - sinC * (backShift * 1.25) + cosC * sideShift,
      pose.waistMid.y + offset.y + 0.015,
      pose.waistMid.z + offset.z - cosC * (backShift * 1.25) - sinC * sideShift
    );
    rig.hairMidBackBone.rotation.set(pose.torsoLeanZ * 0.5 + rig.hairLiftX * 0.35, chestYaw, rig.hairSwayZ * 0.55);

    if (rig.girlHairStrands) {
      const amp = isPlaying ? 0.052 : 0.018;
      for (let i = 0; i < rig.girlHairStrands.length; i++) {
        const st = rig.girlHairStrands[i];
        st.rotation.x = rig.hairLiftX * 0.14 + Math.sin(tSec * 3.2 + i * 0.9) * amp;
        st.rotation.z = rig.hairSwayZ * 0.20 + Math.cos(tSec * 2.7 + i * 0.9) * amp * 0.7;
      }
    }
  }

  // Arms anchored cleanly at shoulder sockets (matching exact L1=0.175 IK length!)
  const tuckFrac = 0.06;
  _shAnchorScratch.x = pose.shoulderL.x + (pose.chest.x - pose.shoulderL.x) * tuckFrac;
  _shAnchorScratch.y = pose.shoulderL.y + (pose.chest.y - pose.shoulderL.y) * tuckFrac;
  _shAnchorScratch.z = pose.shoulderL.z + (pose.chest.z - pose.shoulderL.z) * tuckFrac;
  alignBonePair(
    rig.armL.bone0,
    rig.armL.bone1,
    rig.armL.L1,
    rig.armL.L2,
    _shAnchorScratch,
    pose.elbowL,
    pose.wristL,
    offset,
    pose.facingYaw
  );

  _shAnchorScratch.x = pose.shoulderR.x + (pose.chest.x - pose.shoulderR.x) * tuckFrac;
  _shAnchorScratch.y = pose.shoulderR.y + (pose.chest.y - pose.shoulderR.y) * tuckFrac;
  _shAnchorScratch.z = pose.shoulderR.z + (pose.chest.z - pose.shoulderR.z) * tuckFrac;
  alignBonePair(
    rig.armR.bone0,
    rig.armR.bone1,
    rig.armR.L1,
    rig.armR.L2,
    _shAnchorScratch,
    pose.elbowR,
    pose.wristR,
    offset,
    pose.facingYaw
  );

  // Continuous 5-Bone Jeans Legs
  placeJoint(rig.pantsBones.pelvis, pose.pelvis, offset);
  rig.pantsBones.pelvis.rotation.copy(rig.pelvisBone.rotation);
  alignBonePair(
    rig.pantsBones.thighL,
    rig.pantsBones.calfL,
    rig.pantsBones.L1,
    rig.pantsBones.L2,
    pose.hipL,
    pose.kneeL,
    pose.ankleL,
    offset,
    pose.facingYaw
  );
  alignBonePair(
    rig.pantsBones.thighR,
    rig.pantsBones.calfR,
    rig.pantsBones.L1,
    rig.pantsBones.L2,
    pose.hipR,
    pose.kneeR,
    pose.ankleR,
    offset,
    pose.facingYaw
  );

  // Twist-free Articulated Hands & Fingers
  updateHandRig(
    rig.handL,
    pose.shoulderL,
    pose.elbowL,
    pose.wristL,
    offset,
    pose.facingYaw,
    pose.wristPitchL ?? 0,
    pose.wristYawL ?? 0,
    pose.wristRollL ?? 0,
    pose.fingerPoseL ?? 'relaxed',
    pose.handMudra,
    tSec,
    isPlaying,
    -1
  );
  updateHandRig(
    rig.handR,
    pose.shoulderR,
    pose.elbowR,
    pose.wristR,
    offset,
    pose.facingYaw,
    pose.wristPitchR ?? 0,
    pose.wristYawR ?? 0,
    pose.wristRollR ?? 0,
    pose.fingerPoseR ?? 'relaxed',
    pose.handMudra,
    tSec,
    isPlaying,
    1
  );

  placeJoint(rig.footL, pose.ankleL, offset);
  rig.footL.rotation.order = 'YXZ';
  rig.footL.rotation.set(pose.footPitchL, (pose.footYawL ?? pose.facingYaw) + 0.10, 0);

  placeJoint(rig.footR, pose.ankleR, offset);
  rig.footR.rotation.order = 'YXZ';
  rig.footR.rotation.set(pose.footPitchR, (pose.footYawR ?? pose.facingYaw) - 0.10, 0);
}

// ============================================================================
// 3D ANIMATED MOVIE STAGE CONTROLLER (ROOM ENVIRONMENT IBL + ACES FILMIC)
// ============================================================================

export interface DanceStage3DController {
  resize: (width: number, height: number) => void;
  updateAndRender: (params: {
    boyPose: DancerSkeletonPose;
    girlPose: DancerSkeletonPose;
    boyOffset: Vec3;
    girlOffset: Vec3;
    camState: DanceCamera3DState;
    style: DanceStyle;
    isPlaying: boolean;
    liveEnergy: number;
    tSec: number;
    dt: number;
  }) => void;
  isSoftwareWebGL: () => boolean;
  getGLContext: () => WebGL2RenderingContext | null;
  dispose: () => void;
}

export function createDanceStage3D(container: HTMLElement): DanceStage3DController {
  const isSoftwareGl = (() => {
    try {
      const probe = document.createElement('canvas').getContext('webgl2');
      if (!probe) return true;
      const ext = probe.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
      const gpu = String(probe.getParameter(param));
      probe.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    } catch {
      return false;
    }
  })();

  const isMobileDevice =
    typeof window !== 'undefined' &&
    (window.innerWidth < 768 || Boolean(window.matchMedia?.('(pointer: coarse)').matches));

  const renderer = new THREE.WebGLRenderer({
    antialias: !isSoftwareGl,
    powerPreference: 'default',
    alpha: false,
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.04;
  const maxDpr = isSoftwareGl ? 1 : isMobileDevice ? 1.35 : 1.85;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
  renderer.shadowMap.enabled = !isSoftwareGl;
  renderer.shadowMap.type = isMobileDevice ? THREE.PCFShadowMap : THREE.PCFSoftShadowMap;
  renderer.domElement.style.display = 'block';
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xf6dcb0);
  scene.fog = new THREE.FogExp2(0xf4d8a8, 0.032);

  // RoomEnvironment PBR IBL so Pixar/Disney skin, clearcoat eyes, hair & fabrics reflect naturally!
  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  const envRT = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
  scene.environment = envRT.texture;
  scene.environmentIntensity = 0.65;
  pmremGenerator.dispose();

  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 30);

  // Warm Golden-Hour Movie Studio Lighting (1 shadow caster key light + cool sky hemi + bounce fill + rim)
  const hemiLight = new THREE.HemisphereLight(0xffeed4, 0x625a70, 0.85);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(0xffe4be, 1.55);
  keyLight.position.set(2.4, 2.5, 2.0);
  keyLight.castShadow = !isSoftwareGl;
  const shadowDim = isSoftwareGl || isMobileDevice ? 1024 : 2048;
  keyLight.shadow.mapSize.width = shadowDim;
  keyLight.shadow.mapSize.height = shadowDim;
  keyLight.shadow.camera.near = 0.5;
  keyLight.shadow.camera.far = 10;
  keyLight.shadow.camera.left = -1.6;
  keyLight.shadow.camera.right = 1.6;
  keyLight.shadow.camera.top = 1.6;
  keyLight.shadow.camera.bottom = -0.6;
  keyLight.shadow.bias = -0.0005;
  keyLight.shadow.normalBias = 0.02;
  scene.add(keyLight);

  const fillLight = new THREE.DirectionalLight(0xd8e4ff, 0.42);
  fillLight.position.set(-2.2, 1.4, 1.8);
  scene.add(fillLight);

  const rimLight = new THREE.DirectionalLight(0xffbf6e, 0.80);
  rimLight.position.set(-1.5, 1.8, -2.2);
  scene.add(rimLight);

  const maxAniso = renderer.capabilities.getMaxAnisotropy();

  buildGoldenHourPbrEnvironment(scene, maxAniso);

  // Soft Grounded Ambient Shadows + Crisp Per-Foot Shoe Contact Shadows (eliminates floating feel!)
  const shadowCanvas = document.createElement('canvas');
  shadowCanvas.width = 128;
  shadowCanvas.height = 128;
  const sCtx = shadowCanvas.getContext('2d')!;
  const sg = sCtx.createRadialGradient(64, 64, 8, 64, 64, 60);
  sg.addColorStop(0, 'rgba(18, 15, 28, 0.62)');
  sg.addColorStop(0.62, 'rgba(18, 15, 28, 0.26)');
  sg.addColorStop(1, 'rgba(18, 15, 28, 0)');
  sCtx.fillStyle = sg;
  sCtx.fillRect(0, 0, 128, 128);
  const contactTex = new THREE.CanvasTexture(shadowCanvas);

  const makeFootShadow = () => {
    const m = new THREE.MeshBasicMaterial({
      map: contactTex,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
    });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(0.11, 0.16), m);
    mesh.rotation.x = -Math.PI * 0.5;
    mesh.position.y = 0.0025;
    scene.add(mesh);
    return { mesh, mat: m };
  };

  const boyFootShadowL = makeFootShadow();
  const boyFootShadowR = makeFootShadow();
  const girlFootShadowL = makeFootShadow();
  const girlFootShadowR = makeFootShadow();

  const updateFootShadow = (
    fs: { mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial },
    ankle: Vec3,
    offset: Vec3,
    footYaw: number
  ) => {
    const sx = ankle.x + offset.x + Math.sin(footYaw) * 0.032;
    const sz = ankle.z + offset.z + Math.cos(footYaw) * 0.032;
    const lift = Math.max(0, ankle.y - 0.034);
    const fade = Math.max(0.18, 1 - lift * 12);
    fs.mesh.position.x = sx;
    fs.mesh.position.z = sz;
    fs.mesh.rotation.z = -footYaw;
    const sc = 1 + lift * 4.5;
    fs.mesh.scale.set(sc, sc, 1);
    fs.mat.opacity = 0.78 * fade;
  };

  // Warm Sunset Atmospheric Dust Motes
  const moteCount = 34;
  const moteGeo = new THREE.SphereGeometry(0.0045, 6, 5);
  const moteMat = new THREE.MeshBasicMaterial({
    color: 0xfff3d4,
    transparent: true,
    opacity: 0.50,
  });
  const motes = new THREE.InstancedMesh(moteGeo, moteMat, moteCount);
  motes.frustumCulled = false;
  scene.add(motes);
  const moteDummy = new THREE.Object3D();

  const boyRig = createDancerRig3D('boy', maxAniso);
  const girlRig = createDancerRig3D('girl', maxAniso);
  scene.add(boyRig.root);
  scene.add(girlRig.root);

  if (!isSoftwareGl) {
    renderer.compile(scene, camera);
  }

  let lastStyleAccent: DanceStyle | null = null;
  let moteFrameSkip = 0;

  return {
    isSoftwareWebGL: () => isSoftwareGl,
    getGLContext: () => {
      try {
        return renderer.getContext() as WebGL2RenderingContext;
      } catch {
        return null;
      }
    },
    resize: (width: number, height: number) => {
      const safeW = Math.max(1, width);
      const safeH = Math.max(1, height);
      camera.aspect = safeW / safeH;
      camera.updateProjectionMatrix();
      renderer.setSize(safeW, safeH, false);
    },
    updateAndRender: ({
      boyPose,
      girlPose,
      boyOffset,
      girlOffset,
      camState,
      style,
      isPlaying,
      liveEnergy,
      tSec,
      dt,
    }) => {
      updateDancerRig3D(boyRig, boyPose, boyOffset, tSec, dt, isPlaying);
      updateDancerRig3D(girlRig, girlPose, girlOffset, tSec, dt, isPlaying);

      updateFootShadow(boyFootShadowL, boyPose.ankleL, boyOffset, (boyPose.footYawL ?? boyPose.facingYaw) + 0.10);
      updateFootShadow(boyFootShadowR, boyPose.ankleR, boyOffset, (boyPose.footYawR ?? boyPose.facingYaw) - 0.10);
      updateFootShadow(girlFootShadowL, girlPose.ankleL, girlOffset, (girlPose.footYawL ?? girlPose.facingYaw) + 0.10);
      updateFootShadow(girlFootShadowR, girlPose.ankleR, girlOffset, (girlPose.footYawR ?? girlPose.facingYaw) - 0.10);

      const sAccent = STYLE_ACCENTS[style];
      if (lastStyleAccent !== style) {
        lastStyleAccent = style;
        keyLight.color.setHex(sAccent.keyWarmth);
        rimLight.color.setHex(sAccent.rimColor);
      }
      rimLight.intensity = isPlaying
        ? (0.72 + liveEnergy * 0.30 + camState.beatPulse * 0.25) * sAccent.rimBoost
        : 0.62;

      if (!isMobileDevice || (moteFrameSkip++ & 1) === 0) {
        for (let i = 0; i < moteCount; i++) {
          const seed = i * 2.13;
          const x = Math.sin(seed * 1.7 + tSec * 0.22) * 1.15;
          const y = 0.14 + ((seed * 0.41 + tSec * 0.07) % 1.40);
          const z = -0.3 + Math.cos(seed * 2.3 + tSec * 0.18) * 0.85;
          moteDummy.position.set(x, y, z);
          const sc = 0.65 + Math.sin(tSec * 2.2 + seed) * 0.35;
          moteDummy.scale.setScalar(sc);
          moteDummy.updateMatrix();
          motes.setMatrixAt(i, moteDummy.matrix);
        }
        motes.instanceMatrix.needsUpdate = true;
      }

      const aspect = camera.aspect || 1;
      const distBase = aspect < 0.85 ? 4.45 : aspect < 1.2 ? 3.65 : 3.20;
      const dist = distBase / camState.zoom;
      const targetY = 0.46 + camState.panY;

      const cx = camState.panX + Math.sin(camState.yaw) * Math.cos(camState.pitch) * dist;
      const cy = targetY + Math.sin(camState.pitch) * dist + 0.16;
      const cz = Math.cos(camState.yaw) * Math.cos(camState.pitch) * dist;

      camera.position.set(cx, cy, cz);
      camera.lookAt(camState.panX, targetY, 0);
      if (Math.abs(camState.roll) > 0.0005) {
        camera.rotateZ(camState.roll);
      }

      renderer.render(scene, camera);
    },
    dispose: () => {
      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const mesh = obj as THREE.Mesh;
          mesh.geometry?.dispose();
          const disposeMat = (m: THREE.Material) => {
            const pbr = m as THREE.MeshPhysicalMaterial;
            pbr.map?.dispose();
            pbr.alphaMap?.dispose();
            pbr.bumpMap?.dispose();
            pbr.roughnessMap?.dispose();
            m.dispose();
          };
          if (Array.isArray(mesh.material)) {
            mesh.material.forEach(disposeMat);
          } else if (mesh.material) {
            disposeMat(mesh.material);
          }
        }
      });
      envRT.dispose();
      contactTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    },
  };
}
