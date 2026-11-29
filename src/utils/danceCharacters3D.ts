import * as THREE from 'three';
import {
  DanceCameraMode,
  DancerSkeletonPose,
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
  indian: { keyWarmth: 0xffe4b8, rimColor: 0xffbe6b, rimBoost: 1.0 },
  hiphop: { keyWarmth: 0xffdeb0, rimColor: 0xffa652, rimBoost: 1.08 },
  freestyle: { keyWarmth: 0xffe8c4, rimColor: 0xffca7a, rimBoost: 1.04 },
  classic: { keyWarmth: 0xffe2b4, rimColor: 0xffb35c, rimBoost: 0.96 },
};

export function createInitialCamera3DState(): DanceCamera3DState {
  return {
    panX: 0,
    panY: 0.02,
    zoom: 1,
    yaw: 0.04,
    pitch: 0.04,
    roll: 0,
    beatPulse: 0,
  };
}

export function computeCamera3DTarget(
  mode: DanceCameraMode,
  isPlaying: boolean,
  beatFloat: number,
  liveEnergy: number,
  tSec: number
): DanceCamera3DState {
  if (!isPlaying) {
    return {
      panX: Math.sin(tSec * 0.32) * 0.015,
      panY: 0.02,
      zoom: 1.04,
      yaw: 0.04 + Math.sin(tSec * 0.25) * 0.05,
      pitch: 0.04,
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
        panX: Math.sin(barPhase * 0.5) * 0.04,
        panY: 0.02,
        zoom: 1.0 + beatKick * 0.04,
        yaw: 0.04 + Math.sin(barPhase * 0.4) * 0.14,
        pitch: 0.04,
        roll: Math.sin(barPhase * 0.3) * 0.012,
        beatPulse: beatKick,
      };
    case 'medium_groove':
      return {
        panX: Math.sin(barPhase * 0.7) * 0.05,
        panY: 0.04,
        zoom: 1.14 + beatKick * 0.05,
        yaw: Math.sin(barPhase * 0.6) * 0.20,
        pitch: 0.04,
        roll: Math.sin(barPhase * 0.5) * 0.014,
        beatPulse: beatKick,
      };
    case 'closeup_duo':
      return {
        panX: Math.sin(barPhase * 0.55) * 0.04,
        panY: 0.15,
        zoom: 1.34 + beatKick * 0.05,
        yaw: Math.sin(barPhase * 0.45) * 0.14,
        pitch: 0.02,
        roll: Math.sin(barPhase * 0.4) * 0.012,
        beatPulse: beatKick,
      };
    case 'low_hero':
      return {
        panX: Math.sin(barPhase * 0.6) * 0.05,
        panY: 0.0,
        zoom: 1.16 + beatKick * 0.06,
        yaw: Math.sin(barPhase * 0.5) * 0.22,
        pitch: -0.07,
        roll: Math.sin(barPhase * 0.6) * 0.016,
        beatPulse: beatKick,
      };
    case 'orbit_pan':
      return {
        panX: Math.sin(barPhase * 0.35) * 0.05,
        panY: 0.03,
        zoom: 1.12 + Math.cos(barPhase * 0.5) * 0.05 + beatKick * 0.04,
        yaw: Math.sin(barPhase * 0.42) * 0.38,
        pitch: 0.06 + Math.cos(barPhase * 0.4) * 0.03,
        roll: Math.sin(barPhase * 0.42) * 0.012,
        beatPulse: beatKick,
      };
    case 'drop_zoom':
      return {
        panX: Math.sin(beatPhase * 0.5) * 0.04,
        panY: 0.07,
        zoom: 1.16 + beatKick * 0.10,
        yaw: Math.sin(barPhase * 0.8) * 0.18,
        pitch: 0.0 + beatKick * 0.03,
        roll: Math.sin(beatPhase * 0.5) * 0.016 * liveEnergy,
        beatPulse: beatKick,
      };
    case 'side_angle':
      return {
        panX: Math.cos(barPhase * 0.3) * 0.04,
        panY: 0.03,
        zoom: 1.13 + beatKick * 0.04,
        yaw: (Math.sin(barPhase * 0.25) >= 0 ? 1 : -1) * 0.32 + Math.sin(barPhase * 0.5) * 0.08,
        pitch: 0.05,
        roll: Math.sin(barPhase * 0.4) * 0.012,
        beatPulse: beatKick,
      };
  }
}

export function stepCamera3DState(
  cur: DanceCamera3DState,
  target: DanceCamera3DState,
  dt: number
): DanceCamera3DState {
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

/**
 * Matches uploaded photo composition: Girl left-front, Boy slightly right-back, smoothly animating in duet modes
 */
export function computeDuetPartnerPlacement(
  duetMode: DuetMode,
  isPlaying: boolean,
  beatFloat: number,
  tSec: number
): { boyOffset: Vec3; girlOffset: Vec3; boyYawBias: number; girlYawBias: number } {
  if (!isPlaying) {
    return {
      girlOffset: { x: -0.20, y: 0, z: 0.06 },
      boyOffset: { x: 0.19, y: 0, z: -0.07 },
      girlYawBias: 0.10,
      boyYawBias: -0.10,
    };
  }

  const bar = beatFloat * 0.25;
  switch (duetMode) {
    case 'partner_orbit': {
      const theta = bar * Math.PI * 0.85;
      const rx = 0.25;
      const rz = 0.18;
      const gx = -Math.cos(theta) * rx;
      const gz = Math.sin(theta) * rz;
      return {
        girlOffset: { x: gx, y: 0, z: gz },
        boyOffset: { x: -gx, y: 0, z: -gz },
        girlYawBias: -Math.sin(theta) * 0.20,
        boyYawBias: Math.sin(theta) * 0.20,
      };
    }
    case 'boy_lead':
      return {
        girlOffset: { x: -0.22, y: 0, z: -0.05 },
        boyOffset: { x: 0.14 + Math.sin(tSec * 1.1) * 0.03, y: 0, z: 0.10 },
        girlYawBias: 0.12,
        boyYawBias: -0.06,
      };
    case 'girl_lead':
      return {
        girlOffset: { x: -0.16 + Math.sin(tSec * 1.1) * 0.03, y: 0, z: 0.11 },
        boyOffset: { x: 0.21, y: 0, z: -0.08 },
        girlYawBias: 0.08,
        boyYawBias: -0.14,
      };
    case 'mirror':
      return {
        girlOffset: { x: -0.22 - Math.sin(bar * Math.PI) * 0.04, y: 0, z: 0.03 },
        boyOffset: { x: 0.22 + Math.sin(bar * Math.PI) * 0.04, y: 0, z: -0.03 },
        girlYawBias: 0.12,
        boyYawBias: -0.12,
      };
    case 'call_response':
      return {
        girlOffset: { x: -0.22, y: 0, z: 0.04 - Math.sin(bar * Math.PI) * 0.05 },
        boyOffset: { x: 0.21, y: 0, z: -0.04 + Math.sin(bar * Math.PI) * 0.05 },
        girlYawBias: 0.10,
        boyYawBias: -0.10,
      };
    case 'sync':
    default:
      return {
        girlOffset: { x: -0.20, y: 0, z: 0.06 },
        boyOffset: { x: 0.19, y: 0, z: -0.07 },
        girlYawBias: 0.08,
        boyYawBias: -0.08,
      };
  }
}

// Pre-allocated zero-GC scratch helpers
const _vA = new THREE.Vector3();
const _vB = new THREE.Vector3();
const _vC = new THREE.Vector3();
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
const _mRot = new THREE.Matrix4();

function seededNoise(seed: number): number {
  const s = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return s - Math.floor(s);
}

// ============================================================================
// ANIME CEL-SHADED GRADIENT MAP & INVERTED-HULL INK OUTLINE HELPERS
// ============================================================================

function createAnimeToonGradientMap(): THREE.DataTexture {
  // Crisp luminous 3-band anime cel shading (bright sunlit highlight, warm base, luminous cel shadow)
  const data = new Uint8Array([148, 148, 224, 248, 255]);
  const tex = new THREE.DataTexture(data, data.length, 1, THREE.RedFormat);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  return tex;
}

function createOutlineMaterial(width: number, colorHex = 0x16141e): THREE.MeshBasicMaterial {
  const mat = new THREE.MeshBasicMaterial({
    color: colorHex,
    side: THREE.BackSide,
  });
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uOutlineWidth = { value: width };
    shader.vertexShader = 'uniform float uOutlineWidth;\n' + shader.vertexShader;
    shader.vertexShader = shader.vertexShader.replace(
      '#include <begin_vertex>',
      `#include <begin_vertex>
       transformed += normalize(normal) * uOutlineWidth;`
    );
  };
  mat.customProgramCacheKey = () => `anime_outline_v2_${width.toFixed(5)}_${colorHex}`;
  return mat;
}

function addSkinnedOutline(
  parent: THREE.Object3D,
  src: THREE.SkinnedMesh,
  outlineMat: THREE.Material
) {
  const out = new THREE.SkinnedMesh(src.geometry, outlineMat);
  out.frustumCulled = false;
  out.castShadow = false;
  out.receiveShadow = false;
  parent.add(out);
  out.bind(src.skeleton);
}

function addMeshOutline(src: THREE.Mesh, outlineMat: THREE.Material) {
  const out = new THREE.Mesh(src.geometry, outlineMat);
  out.castShadow = false;
  out.receiveShadow = false;
  src.add(out);
}

// ============================================================================
// ANIME PROCEDURAL TEXTURES (ATTRACTIVE FACES, SILK HAIR, CLEAN DENIM & OUTFITS)
// ============================================================================

function createAnimeFaceTexture(isGirl: boolean): THREE.CanvasTexture {
  const sz = 1024;
  const c = document.createElement('canvas');
  c.width = sz;
  c.height = sz;
  const ctx = c.getContext('2d')!;

  // Sunlit warm luminous peach skin tone
  ctx.fillStyle = isGirl ? '#f2b18f' : '#e49a76';
  ctx.fillRect(0, 0, sz, sz);

  // Smooth hairline transition at top & nape
  const topGrad = ctx.createLinearGradient(0, 0, 0, 325);
  topGrad.addColorStop(0, '#161624');
  topGrad.addColorStop(0.66, '#161624');
  topGrad.addColorStop(1, 'rgba(22, 22, 36, 0)');
  ctx.fillStyle = topGrad;
  ctx.fillRect(0, 0, sz, 325);

  // Soft warm cel-shaded jaw & under-chin gradient
  const chinShade = ctx.createLinearGradient(0, 695, 0, sz);
  chinShade.addColorStop(0, 'rgba(186, 98, 72, 0)');
  chinShade.addColorStop(0.42, 'rgba(186, 98, 72, 0.22)');
  chinShade.addColorStop(1, 'rgba(162, 76, 54, 0.38)');
  ctx.fillStyle = chinShade;
  ctx.fillRect(0, 695, sz, sz - 695);

  const addBlush = (cx: number, cy: number, rx: number, ry: number, col: string) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(1, ry / rx);
    const g = ctx.createRadialGradient(0, 0, 2, 0, 0, rx);
    g.addColorStop(0, col);
    g.addColorStop(1, 'rgba(235, 96, 78, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, rx, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  // Warm rosy cheek glow
  addBlush(396, 560, 56, 36, isGirl ? 'rgba(236, 94, 82, 0.42)' : 'rgba(210, 92, 74, 0.24)');
  addBlush(628, 560, 56, 36, isGirl ? 'rgba(236, 94, 82, 0.42)' : 'rgba(210, 92, 74, 0.24)');

  // Expressive sculpted eyebrows + subtle soft eyelid crease
  ctx.strokeStyle = '#1b1622';
  ctx.lineWidth = isGirl ? 4.2 : 5.6;
  ctx.lineCap = 'round';
  for (const s of [-1, 1]) {
    ctx.beginPath();
    if (isGirl) {
      ctx.moveTo(512 + s * 42, 434);
      ctx.quadraticCurveTo(512 + s * 74, 417, 512 + s * 108, 433);
    } else {
      ctx.moveTo(512 + s * 38, 438);
      ctx.quadraticCurveTo(512 + s * 72, 424, 512 + s * 108, 425);
    }
    ctx.stroke();

    // Soft upper eyelid crease arc
    ctx.save();
    ctx.strokeStyle = 'rgba(155, 76, 56, 0.36)';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(512 + s * 44, 456);
    ctx.quadraticCurveTo(512 + s * 74, 446, 512 + s * 102, 458);
    ctx.stroke();
    ctx.restore();
  }

  // Clearly defined 3D-aligned Nose Bridge highlight + warm under-tip shadow + soft nostril accents
  const noseBridgeGrad = ctx.createLinearGradient(512, 488, 512, 564);
  noseBridgeGrad.addColorStop(0, 'rgba(255, 238, 224, 0.0)');
  noseBridgeGrad.addColorStop(0.55, 'rgba(255, 240, 226, 0.44)');
  noseBridgeGrad.addColorStop(1, 'rgba(255, 242, 230, 0.62)');
  ctx.strokeStyle = noseBridgeGrad;
  ctx.lineWidth = isGirl ? 5.5 : 6.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(512, 492);
  ctx.lineTo(512, 558);
  ctx.stroke();

  // Warm nasal tip & under-nose contour shadow (makes nose clearly visible at all angles!)
  const noseShadow = ctx.createRadialGradient(512, 569, 2, 512, 569, 22);
  noseShadow.addColorStop(0, 'rgba(168, 76, 54, 0.62)');
  noseShadow.addColorStop(0.65, 'rgba(176, 86, 62, 0.25)');
  noseShadow.addColorStop(1, 'rgba(176, 86, 62, 0)');
  ctx.fillStyle = noseShadow;
  ctx.beginPath();
  ctx.ellipse(512, 568, 20, 12, 0, 0, Math.PI * 2);
  ctx.fill();

  // Delicate crisp nostril/tip accent line
  ctx.strokeStyle = 'rgba(128, 50, 36, 0.78)';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(503, 565);
  ctx.quadraticCurveTo(512, 571, 521, 565);
  ctx.stroke();

  // Attractive, Clearly Visible Expressive Lips (Cupid's bow + warm lip volume + soft smile!)
  const mouthY = 626;
  if (isGirl) {
    // Upper lip (rich warm rose-coral with sculpted Cupid's bow)
    ctx.fillStyle = '#cc525c';
    ctx.beginPath();
    ctx.moveTo(476, mouthY);
    ctx.quadraticCurveTo(492, mouthY - 12, 504, mouthY - 10);
    ctx.quadraticCurveTo(512, mouthY - 7, 520, mouthY - 10);
    ctx.quadraticCurveTo(532, mouthY - 12, 548, mouthY);
    ctx.quadraticCurveTo(512, mouthY + 5, 476, mouthY);
    ctx.closePath();
    ctx.fill();

    // Lower lip (plump glossy warm rose-coral)
    ctx.fillStyle = '#de676f';
    ctx.beginPath();
    ctx.moveTo(479, mouthY + 1);
    ctx.quadraticCurveTo(512, mouthY + 20, 545, mouthY + 1);
    ctx.quadraticCurveTo(512, mouthY + 6, 479, mouthY + 1);
    ctx.closePath();
    ctx.fill();

    // Subtle soft smile teeth glint & crisp lip-line
    ctx.fillStyle = '#fff5f2';
    ctx.beginPath();
    ctx.ellipse(512, mouthY + 2, 16, 3.2, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#6e232c';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(476, mouthY);
    ctx.quadraticCurveTo(512, mouthY + 7, 548, mouthY);
    ctx.stroke();

    // Glossy lower-lip specular highlight
    ctx.fillStyle = 'rgba(255, 224, 224, 0.58)';
    ctx.beginPath();
    ctx.ellipse(512, mouthY + 10, 14, 3.0, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Boy: Handsome natural sculpted warm rose-terracotta lips + confident slight smile
    ctx.fillStyle = '#b96958';
    ctx.beginPath();
    ctx.moveTo(482, mouthY);
    ctx.quadraticCurveTo(498, mouthY - 7, 512, mouthY - 5);
    ctx.quadraticCurveTo(526, mouthY - 7, 542, mouthY);
    ctx.quadraticCurveTo(512, mouthY + 13, 482, mouthY);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = '#5e2820';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(481, mouthY + 1);
    ctx.quadraticCurveTo(512, mouthY + 5, 543, mouthY - 1);
    ctx.stroke();

    ctx.fillStyle = 'rgba(248, 198, 182, 0.35)';
    ctx.beginPath();
    ctx.ellipse(512, mouthY + 7, 12, 2.4, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createAnimeEyeTexture(isGirl: boolean): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;

  // Clean luminous sclera with subtle upper eyelid shadow
  ctx.fillStyle = '#fcfaf6';
  ctx.fillRect(0, 0, 512, 512);
  const scleraTop = ctx.createLinearGradient(0, 88, 0, 232);
  scleraTop.addColorStop(0, 'rgba(176, 172, 196, 0.42)');
  scleraTop.addColorStop(1, 'rgba(176, 172, 196, 0)');
  ctx.fillStyle = scleraTop;
  ctx.fillRect(0, 88, 512, 144);

  const cx = 256;
  const cy = 262;
  const rx = isGirl ? 102 : 90;
  const ry = isGirl ? 128 : 112;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(1, ry / rx);
  const irisGrad = ctx.createRadialGradient(0, rx * 0.25, rx * 0.12, 0, 0, rx);
  if (isGirl) {
    irisGrad.addColorStop(0, '#0e0b16');
    irisGrad.addColorStop(0.50, '#2a1a2e');
    irisGrad.addColorStop(0.84, '#6e3b30');
    irisGrad.addColorStop(1, '#120d16');
  } else {
    irisGrad.addColorStop(0, '#0f101b');
    irisGrad.addColorStop(0.54, '#212742');
    irisGrad.addColorStop(0.86, '#404c75');
    irisGrad.addColorStop(1, '#10121e');
  }
  ctx.fillStyle = irisGrad;
  ctx.beginPath();
  ctx.arc(0, 0, rx, 0, Math.PI * 2);
  ctx.fill();

  // Luminous golden-amber lower iris crescent glow
  ctx.fillStyle = isGirl ? 'rgba(244, 178, 128, 0.34)' : 'rgba(148, 182, 238, 0.28)';
  ctx.beginPath();
  ctx.ellipse(0, rx * 0.45, rx * 0.62, rx * 0.28, 0, 0, Math.PI * 2);
  ctx.fill();

  // Crisp bright anime eye highlights
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(-rx * 0.34, -rx * 0.34, rx * 0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(rx * 0.28, rx * 0.28, rx * 0.11, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Graceful upper lash fringe + soft lower lid edge
  ctx.strokeStyle = '#14121c';
  ctx.lineWidth = isGirl ? 18 : 17;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.ellipse(cx, cy - 6, rx + 18, ry + 14, 0, Math.PI * 1.08, Math.PI * 1.92);
  ctx.stroke();

  if (isGirl) {
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(cx + rx + 8, cy - 46);
    ctx.quadraticCurveTo(cx + rx + 34, cy - 58, cx + rx + 44, cy - 72);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createHairTexture(isGirl: boolean): THREE.CanvasTexture {
  const sz = 512;
  const c = document.createElement('canvas');
  c.width = sz;
  c.height = sz;
  const ctx = c.getContext('2d')!;

  // Rich sleek midnight-black hair base
  ctx.fillStyle = '#171725';
  ctx.fillRect(0, 0, sz, sz);

  // Smooth horizontal silk-sheen halo band (anime hair highlight!)
  const sheen = ctx.createLinearGradient(0, sz * 0.18, 0, sz * 0.52);
  sheen.addColorStop(0, 'rgba(72, 68, 108, 0)');
  sheen.addColorStop(0.45, isGirl ? 'rgba(92, 82, 128, 0.38)' : 'rgba(84, 84, 124, 0.32)');
  sheen.addColorStop(1, 'rgba(72, 68, 108, 0)');
  ctx.fillStyle = sheen;
  ctx.fillRect(0, sz * 0.18, sz, sz * 0.34);

  // Ultra-subtle soft vertical silk tonal ribbons (smooth & cohesive, zero harsh lines!)
  for (let i = 0; i < 16; i++) {
    const x = (i / 16) * sz;
    const g = ctx.createLinearGradient(x, 0, x + 20, 0);
    g.addColorStop(0, 'rgba(255, 255, 255, 0)');
    g.addColorStop(0.5, i % 2 === 0 ? 'rgba(130, 118, 172, 0.09)' : 'rgba(10, 10, 18, 0.14)');
    g.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(x, 0, 20, sz);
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

  // Vibrant sunset tangerine-coral fitted top
  ctx.fillStyle = '#e77438';
  ctx.fillRect(0, 0, sz, sz);

  // Ribbed hem shading + warm sunlit upper highlight
  const topGlow = ctx.createLinearGradient(0, 0, 0, sz * 0.45);
  topGlow.addColorStop(0, 'rgba(255, 198, 148, 0.22)');
  topGlow.addColorStop(1, 'rgba(255, 198, 148, 0)');
  ctx.fillStyle = topGlow;
  ctx.fillRect(0, 0, sz, sz * 0.45);

  const bottomGrad = ctx.createLinearGradient(0, sz * 0.78, 0, sz);
  bottomGrad.addColorStop(0, 'rgba(156, 62, 20, 0)');
  bottomGrad.addColorStop(1, 'rgba(140, 52, 16, 0.30)');
  ctx.fillStyle = bottomGrad;
  ctx.fillRect(0, sz * 0.78, sz, sz * 0.22);

  // Delicate subtle contoured rib texture
  ctx.strokeStyle = 'rgba(148, 58, 18, 0.22)';
  ctx.lineWidth = 1.6;
  for (let x = 16; x < sz; x += 24) {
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

  ctx.fillStyle = '#9295aa';
  ctx.fillRect(0, 0, sz, sz);

  ctx.fillStyle = '#34364a';
  const step = 18;
  for (let x = 5; x < sz; x += step) {
    ctx.fillRect(x, 0, 2.8, sz);
  }

  const hemGrad = ctx.createLinearGradient(0, sz * 0.75, 0, sz);
  hemGrad.addColorStop(0, 'rgba(40, 42, 60, 0)');
  hemGrad.addColorStop(1, 'rgba(40, 42, 60, 0.20)');
  ctx.fillStyle = hemGrad;
  ctx.fillRect(0, sz * 0.75, sz, sz * 0.25);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

function createAnimeJeansTexture(isGirl: boolean): THREE.CanvasTexture {
  const sz = 512;
  const c = document.createElement('canvas');
  c.width = sz;
  c.height = sz;
  const ctx = c.getContext('2d')!;

  // Smooth solid anime denim (NO dark horizontal zigzag tear lines!)
  ctx.fillStyle = isGirl ? '#5680ba' : '#37538a';
  ctx.fillRect(0, 0, sz, sz);

  // Subtle sunlit front thigh wash gradient
  const highlight = ctx.createLinearGradient(0, sz * 0.18, 0, sz * 0.76);
  highlight.addColorStop(0, 'rgba(175, 206, 245, 0)');
  highlight.addColorStop(0.48, isGirl ? 'rgba(182, 212, 248, 0.18)' : 'rgba(128, 162, 222, 0.14)');
  highlight.addColorStop(1, 'rgba(175, 206, 245, 0)');
  ctx.fillStyle = highlight;
  ctx.fillRect(0, sz * 0.18, sz, sz * 0.58);

  // Crisp subtle waist topstitching & side seams only
  ctx.strokeStyle = isGirl ? 'rgba(28, 42, 74, 0.34)' : 'rgba(20, 30, 58, 0.36)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(0, 26);
  ctx.lineTo(sz, 26);
  ctx.moveTo(128, 0);
  ctx.lineTo(128, sz);
  ctx.moveTo(384, 0);
  ctx.lineTo(384, sz);
  ctx.stroke();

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
  grad.addColorStop(0.0, '#4f5d78');
  grad.addColorStop(0.32, '#8b8590');
  grad.addColorStop(0.58, '#ecc294');
  grad.addColorStop(0.84, '#fde8be');
  grad.addColorStop(1.0, '#ffe9be');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // Soft glowing sunset sun bloom near upper center behind branches
  const sun = ctx.createRadialGradient(246, 340, 12, 246, 340, 190);
  sun.addColorStop(0, 'rgba(255, 251, 232, 0.85)');
  sun.addColorStop(0.45, 'rgba(255, 234, 186, 0.35)');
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

  ctx.fillStyle = '#524b4c';
  ctx.fillRect(0, 0, 512, 512);

  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, 'rgba(245, 198, 120, 0.14)');
  grad.addColorStop(0.4, 'rgba(82, 75, 76, 0)');
  grad.addColorStop(1, 'rgba(42, 38, 44, 0.35)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle sunlit pebbles / road specks like the uploaded photo
  for (let i = 0; i < 42; i++) {
    const px = seededNoise(i * 3.1) * 512;
    const py = seededNoise(i * 7.3) * 512;
    ctx.fillStyle = i % 3 === 0 ? 'rgba(250, 215, 155, 0.25)' : 'rgba(38, 34, 38, 0.18)';
    ctx.beginPath();
    ctx.ellipse(px, py, 2 + (i % 3), 1.4, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// ============================================================================
// CUSTOM ANIME 3D GEOMETRIES (BLOUSY HOODIE, PINSTRIPED SHIRT, BAGGY JEANS, RIBBON HAIR)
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

/**
 * Curved Flat-Ribbon Anime Hair Lock Blade (clean sharp pointed tip, smooth curved cross-section, ZERO worms!)
 */
function buildAnimeStrandBladeGeo(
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
      // Concave-curved diamond/ribbon cross-section like cel-shaded anime hair!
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
    pts.push(new THREE.Vector2(Math.max(0.001, r), t));
  }
  const geo = new THREE.LatheGeometry(pts, radialSegs);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Partial-range 2-Bone Skinned Arm/Sleeve Builder (stylish 3/4 fitted sleeve for girl, rolled sleeve for boy)
 */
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
 * Clean Seamless 5-Bone Skinned Jeans (ZERO leg-to-trunk intersection & ZERO torn seams!)
 * Bones: 0=pelvis(0,0,0), 1=thighL(-hipW,-0.016,0) rotX=PI, 2=calfL(-hipW,-0.016-L1,0) rotX=PI, ...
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

  const calcWeights = (x: number, y: number, side: -1 | 0 | 1): [number, number, number, number, number, number] => {
    const hipY = -0.016;
    const kneeY = hipY - legL1;

    if (y >= 0.014) {
      return [0, 1, 3, 1, 0, 0];
    }

    const rawHip = (0.014 - y) / 0.068;
    const ch = Math.max(0, Math.min(1, rawHip));
    const wLeg = ch * ch * (3 - 2 * ch);
    const wPelvis = 1 - wLeg;

    if (side === 0) {
      const sideBias = Math.max(-1, Math.min(1, x / hipW));
      const wR = wLeg * (0.5 + sideBias * 0.5);
      const wL = wLeg - wR;
      return [0, 1, 3, wPelvis, wL, wR];
    }

    const thighIdx = side < 0 ? 1 : 3;
    const calfIdx = side < 0 ? 2 : 4;

    const rawKnee = (kneeY + 0.044 - y) / 0.088;
    const ck = Math.max(0, Math.min(1, rawKnee));
    const wCalf = ck * ck * (3 - 2 * ck);
    const wThigh = 1 - wCalf;

    return [0, thighIdx, calfIdx, wPelvis, wLeg * wThigh, wLeg * wCalf];
  };

  // PART A: Smooth Waist, Curvy Hips & Full Realistic Sculpted Glutes (y = +0.058 down to -0.044)
  const trunkSegsY = 16;
  const trunkSegsR = 40;
  for (let iy = 0; iy <= trunkSegsY; iy++) {
    const v = iy / trunkSegsY;
    const y = 0.058 - v * 0.102; // +0.058 .. -0.044

    // Girl: realistic curvy hips (0.074 -> 0.116); Boy: athletic hips (0.096 -> 0.110)
    let rx: number;
    let rzFrontBase: number;
    if (isGirl) {
      const curve = Math.sin(Math.min(1, v * 1.10) * Math.PI * 0.65);
      rx = 0.074 + curve * 0.042;
      rzFrontBase = 0.054 + curve * 0.018;
    } else {
      const curve = Math.sin(Math.min(1, v * 1.10) * Math.PI * 0.60);
      rx = 0.096 + curve * 0.014;
      rzFrontBase = 0.068 + curve * 0.006;
    }

    const pinch = Math.pow(v, 2.5) * 0.28;
    // Bilateral sculpted glute projection peaking around mid-lower seat (v ~ 0.56)
    const gluteVert = Math.exp(-Math.pow((v - 0.56) / 0.34, 2));
    for (let ir = 0; ir <= trunkSegsR; ir++) {
      const u = ir / trunkSegsR;
      const phi = u * Math.PI * 2;
      const sinP = Math.sin(phi);
      const cosP = Math.cos(phi);
      const centerFactor = Math.exp(-Math.pow(sinP / 0.26, 2));
      const x = sinP * rx;

      let z: number;
      if (cosP >= 0) {
        const rzF = rzFrontBase * (1 - pinch * centerFactor);
        z = cosP * rzF;
      } else {
        // Full rounded anatomical glutes with subtle natural center cleft!
        const cheekShape = 0.66 + 0.34 * Math.exp(-Math.pow((Math.abs(sinP) - 0.45) / 0.35, 2));
        const cleftDip = Math.exp(-Math.pow(sinP / 0.16, 2)) * 0.009 * Math.sin(v * Math.PI);
        const rzB =
          (isGirl ? 0.066 : 0.072) +
          gluteVert * cheekShape * (isGirl ? 0.048 : 0.034) -
          cleftDip -
          pinch * centerFactor * 0.020;
        z = cosP * rzB;
      }

      const [i0, i1, i2, w0, w1, w2] = calcWeights(x, y, 0);
      pushVert(x, y, z, u * 2, v * 0.25, i0, i1, i2, w0, w1, w2);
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

  // PART B: Left & Right Trouser Legs (centerX=±0.056, rxTop=0.050 -> ONLY 1cm realistic inner crease, ZERO piercing!)
  const legSegsY = 34;
  const legSegsR = 28;
  for (const side of [-1, 1] as const) {
    const baseVIdx = verts.length / 3;
    const centerX = side * hipW;

    for (let iy = 0; iy <= legSegsY; iy++) {
      const v = iy / legSegsY;
      const yStart = -0.012;
      const yEnd = -0.016 - legL1 - legL2 + 0.014;
      const y = yStart + v * (yEnd - yStart);

      const rootTuck = Math.min(1, v / 0.12);
      const smoothTuck = rootTuck * rootTuck * (3 - 2 * rootTuck);

      let rx: number;
      let rz: number;
      if (isGirl) {
        const fullProfile =
          v < 0.45
            ? 0.053 - (v / 0.45) * 0.013
            : v < 0.72
            ? 0.040 + Math.sin(((v - 0.45) / 0.27) * Math.PI) * 0.004
            : 0.040 - ((v - 0.72) / 0.28) * 0.005;
        rx = 0.050 * (1 - smoothTuck) + fullProfile * smoothTuck;
        rz = 0.058 * (1 - smoothTuck) + (fullProfile * 1.10) * smoothTuck;
      } else {
        const fullProfile = 0.052 - v * 0.016;
        rx = 0.050 * (1 - smoothTuck) + fullProfile * smoothTuck;
        rz = 0.058 * (1 - smoothTuck) + (fullProfile * 1.08) * smoothTuck;
      }

      // Smooth posterior thigh/glute-fold transition at upper back thigh
      const upperBackBlend = Math.max(0, 1 - v / 0.30) * (isGirl ? 0.014 : 0.010);

      for (let ir = 0; ir <= legSegsR; ir++) {
        const u = ir / legSegsR;
        const phi = u * Math.PI * 2;
        const sinP = Math.sin(phi);
        const cosP = Math.cos(phi);
        const x = centerX + sinP * rx;
        const z = cosP * (rz + (cosP < 0 ? upperBackBlend : 0));

        const [i0, i1, i2, w0, w1, w2] = calcWeights(x, y, side);
        pushVert(x, y, z, u, 0.25 + v * 0.75, i0, i1, i2, w0, w1, w2);
      }
    }

    for (let iy = 0; iy < legSegsY; iy++) {
      for (let ir = 0; ir < legSegsR; ir++) {
        const a = baseVIdx + iy * (legSegsR + 1) + ir;
        const b = a + (legSegsR + 1);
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
  return geo;
}

/**
 * Girl Anatomical Hourglass Skin Torso (slim cinched waist, subtle sculpted navel, feminine bust & collarbone!)
 * Spans y = 0.044 (inside high-waist jeans) to y = 0.292 (neck base).
 */
function buildGirlAttractiveTorsoSkinGeo(): THREE.BufferGeometry {
  const segsY = 30;
  const segsR = 40;
  const verts: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const skinIndices: number[] = [];
  const skinWeights: number[] = [];

  const yMin = 0.044;
  const yMax = 0.292;

  for (let iy = 0; iy <= segsY; iy++) {
    const v = iy / segsY;
    const y = yMin + (yMax - yMin) * v;

    const rawW = (y - 0.03) / 0.17;
    const cw = Math.max(0, Math.min(1, rawW));
    const w1 = cw * cw * (3 - 2 * cw);
    const w0 = 1 - w1;

    let rx: number;
    let rz: number;
    if (y < 0.105) {
      // Hips -> slim hourglass waist (y ~ 0.102)
      const u = (y - yMin) / (0.105 - yMin);
      const s = u * u * (3 - 2 * u);
      rx = 0.068 * (1 - s) + 0.055 * s;
      rz = 0.049 * (1 - s) + 0.043 * s;
    } else if (y < 0.228) {
      // Ribcage widening gracefully up toward feminine chest/shoulders
      const u = (y - 0.105) / (0.228 - 0.105);
      const s = u * u * (3 - 2 * u);
      rx = 0.055 * (1 - s) + 0.082 * s;
      rz = 0.043 * (1 - s) + 0.056 * s;
    } else if (y < 0.258) {
      // Narrow feminine shoulder slope
      const u = (y - 0.228) / (0.258 - 0.228);
      const s = u * u * (3 - 2 * u);
      rx = 0.082 * (1 - s) + 0.072 * s;
      rz = 0.056 * (1 - s) + 0.048 * s;
    } else {
      // Taper cleanly to slender neck base
      const u = (y - 0.258) / (yMax - 0.258);
      const s = u * u * (3 - 2 * u);
      rx = 0.072 * (1 - s) + 0.023 * s;
      rz = 0.048 * (1 - s) + 0.022 * s;
    }

    for (let ir = 0; ir <= segsR; ir++) {
      const u = ir / segsR;
      const phi = u * Math.PI * 2;
      const sinP = Math.sin(phi);
      const cosP = Math.cos(phi);

      const x = sinP * rx;
      let z = cosP * rz;

      // Sculpted bilateral feminine bust contour (y = 0.160 .. 0.232)
      if (cosP > 0 && y > 0.155 && y < 0.235) {
        const by = (y - 0.194) / 0.036;
        const bx = (Math.abs(sinP) - 0.42) / 0.34;
        const lobe = Math.exp(-(by * by + bx * bx)) * Math.max(0, cosP);
        z += lobe * 0.030;
      }

      // Subtle sculpted inward navel & soft center midriff line on bare waist
      if (cosP > 0.7 && y > 0.075 && y < 0.102) {
        const ny = (y - 0.088) / 0.008;
        const nx = sinP / 0.10;
        const dimple = Math.exp(-(ny * ny + nx * nx));
        z -= dimple * 0.0038;
      }

      verts.push(x, y, z);
      uvs.push(u, v);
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
 * Girl Stylish Fitted Cropped Sweetheart Top (y = 0.136..0.258 -> NEVER overlaps jeans at y <= 0.056!)
 */
function buildGirlCroppedTopGeo(): THREE.BufferGeometry {
  const segsY = 22;
  const segsR = 40;
  const verts: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const skinIndices: number[] = [];
  const skinWeights: number[] = [];

  const yMin = 0.136;

  for (let iy = 0; iy <= segsY; iy++) {
    const v = iy / segsY;

    for (let ir = 0; ir <= segsR; ir++) {
      const u = ir / segsR;
      const phi = u * Math.PI * 2;
      const sinP = Math.sin(phi);
      const cosP = Math.cos(phi);

      // Sweetheart neckline dipping in front while staying high over shoulders so sleeves join seamlessly!
      const frontScoop = cosP > 0 ? Math.pow(cosP, 1.45) * 0.036 * (1 - 0.25 * Math.sin(Math.abs(sinP) * Math.PI)) : 0;
      const backScoop = cosP < 0 ? Math.pow(-cosP, 1.45) * 0.014 : 0;
      const sideLift = Math.pow(Math.abs(sinP), 2.0) * 0.008;
      const yTopAtAngle = 0.256 + sideLift - frontScoop - backScoop;
      const y = yMin + (yTopAtAngle - yMin) * v;

      const rawW = (y - 0.03) / 0.17;
      const cw = Math.max(0, Math.min(1, rawW));
      const w1 = cw * cw * (3 - 2 * cw);
      const w0 = 1 - w1;

      const bodyU = Math.min(1, Math.max(0, (y - 0.105) / (0.228 - 0.105)));
      const s = bodyU * bodyU * (3 - 2 * bodyU);
      const rx = (0.055 * (1 - s) + 0.083 * s) + 0.0055;
      const rz = (0.043 * (1 - s) + 0.057 * s) + 0.0055;

      const x = sinP * rx;
      let z = cosP * rz;

      // Matches sculpted bust contour cleanly outside skin with subtle cloth sheen offset
      if (cosP > 0 && y > 0.155 && y < 0.235) {
        const by = (y - 0.194) / 0.036;
        const bx = (Math.abs(sinP) - 0.42) / 0.34;
        const lobe = Math.exp(-(by * by + bx * bx)) * Math.max(0, cosP);
        z += lobe * 0.032;
      }

      verts.push(x, y, z);
      uvs.push(u * 2, 1 - v);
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
 * Boy Athletic V-Taper Torso Tops (inner navy tee + open pinstripe shirt tucked cleanly at belt y=0.054 -> ZERO clipping!)
 */
function buildBoyAthleticTopGeo(
  yMin: number,
  yMax: number,
  isOvershirt: boolean,
  openFrontAngle = 0
): THREE.BufferGeometry {
  const segsY = 24;
  const segsR = 36;
  const verts: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const skinIndices: number[] = [];
  const skinWeights: number[] = [];

  for (let iy = 0; iy <= segsY; iy++) {
    const v = iy / segsY;
    const y = yMin + (yMax - yMin) * v;

    const rawW = (y - 0.03) / 0.17;
    const cw = Math.max(0, Math.min(1, rawW));
    const w1 = cw * cw * (3 - 2 * cw);
    const w0 = 1 - w1;

    const extra = isOvershirt ? 0.008 : 0;
    let rx: number;
    let rz: number;
    if (y < 0.12) {
      // Trim tucked athletic waist inside belt
      const u = Math.max(0, (y - yMin) / (0.12 - yMin));
      rx = 0.088 + extra + u * 0.006;
      rz = 0.060 + extra + u * 0.004;
    } else if (y < 0.258) {
      // Strong athletic male V-taper up to broad shoulders (rx ~ 0.122)
      const u = (y - 0.12) / (0.258 - 0.12);
      const s = u * u * (3 - 2 * u);
      rx = 0.094 + extra + s * 0.028;
      rz = 0.064 + extra + s * 0.011;
    } else {
      const u = Math.min(1, (y - 0.258) / (yMax - 0.258));
      const s = u * u * (3 - 2 * u);
      rx = (0.122 + extra) * (1 - s) + (openFrontAngle > 0 ? 0.046 : 0.030) * s;
      rz = (0.075 + extra) * (1 - s) + (openFrontAngle > 0 ? 0.036 : 0.026) * s;
    }

    const phiMin = openFrontAngle;
    const phiMax = Math.PI * 2 - openFrontAngle;

    for (let ir = 0; ir <= segsR; ir++) {
      const u = ir / segsR;
      const phi = phiMin + (phiMax - phiMin) * u;
      const sinP = Math.sin(phi);
      const cosP = Math.cos(phi);
      const clothWave = Math.sin(phi * 5 + v * 6) * 0.0018 * Math.sin(v * Math.PI);
      const x = sinP * (rx + clothWave);
      const z = cosP * (rz + clothWave);
      verts.push(x, y, z);
      uvs.push(u * (isOvershirt ? 1.8 : 1), 1 - v);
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
 * Attractive Head Geometry: Natural Soft Rounded Oval/Heart Jaw (NO pointy chin!), Distinct 3D Nose & 3D Lips!
 */
function buildAnimeHeadGeo(isGirl: boolean, headR: number): THREE.SphereGeometry {
  const geo = new THREE.SphereGeometry(1, 64, 48);
  geo.rotateY(-Math.PI * 0.5);

  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);

    y *= isGirl ? 1.08 : 1.10;
    x *= isGirl ? 0.96 : 0.97;
    z *= isGirl ? 0.93 : 0.95;

    if (y < 0.06) {
      const u = Math.min(1, Math.max(0, -y / 1.08));
      // Natural rounded cheeks and smooth soft jawline (no pinched cone chin!)
      const cheek = Math.exp(-Math.pow((u - 0.22) / 0.24, 2)) * (isGirl ? 0.085 : 0.055);
      const jawTaper = isGirl
        ? 1 - Math.pow(u, 2.05) * 0.26
        : 1 - Math.pow(u, 2.15) * 0.20;
      x *= jawTaper + cheek;

      // Soften chin bottom slightly so lower pole forms a graceful oval curve
      if (u > 0.72) {
        const chinLift = Math.pow((u - 0.72) / 0.28, 2) * 0.08;
        y += chinLift;
      }

      if (z > 0) {
        z *= 0.96 + Math.exp(-Math.pow((u - 0.70) / 0.26, 2)) * 0.04;
      } else {
        z *= 1 - u * 0.22;
      }
    }

    // Distinct Sculpted 3D Nose Bridge & Tip (y = +0.06 down to -0.19)
    if (z > 0.62 && y > -0.22 && y < 0.08 && Math.abs(x) < 0.16) {
      const ny = (y - (-0.13)) / 0.19;
      if (ny >= -0.45 && ny <= 1.05) {
        const prof = ny < 0 ? Math.max(0, 1 + ny * 2.1) : Math.pow(1 - ny * 0.62, 0.85);
        const ridge = Math.exp(-Math.pow(x / 0.072, 2)) * prof * (isGirl ? 0.138 : 0.148);
        // Subtle soft nostril wings near nose base
        const wing = Math.exp(-Math.pow((y - (-0.14)) / 0.045, 2) - Math.pow((Math.abs(x) - 0.075) / 0.038, 2)) * 0.032;
        z += ridge + wing;
      }
    }

    // Distinct Sculpted 3D Upper & Lower Lip Pillow (y = -0.26 .. -0.45)
    if (z > 0.60 && y < -0.24 && y > -0.46 && Math.abs(x) < 0.25) {
      const lx = x / 0.15;
      const lyUpper = (y - (-0.315)) / 0.036;
      const lyLower = (y - (-0.375)) / 0.042;
      const upperPillow = Math.exp(-(lx * lx + lyUpper * lyUpper)) * (isGirl ? 0.062 : 0.052);
      const lowerPillow = Math.exp(-(lx * lx * 1.15 + lyLower * lyLower)) * (isGirl ? 0.068 : 0.056);
      z += upperPillow + lowerPillow;
    }

    pos.setXYZ(i, x * headR, y * headR, z * headR);
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * Sleek Smooth Hair Crown Wrapping Scalp Cleanly
 */
function buildAnimeCrownGeo(isGirl: boolean, headR: number): THREE.BufferGeometry {
  const segsU = 44;
  const segsV = 20;
  const verts: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const shellR = headR * (isGirl ? 1.105 : 1.10);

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
        frontWeight * (isGirl ? 0.28 : 0.26) * Math.PI +
        sideWeight * (isGirl ? 0.53 : 0.49) * Math.PI +
        backWeight * (isGirl ? 0.72 : 0.66) * Math.PI;

      const theta = v * maxTheta;
      const sinT = Math.sin(theta);
      const cosT = Math.cos(theta);

      const x = sinT * sinP * shellR * 0.995;
      const y = cosT * shellR * (isGirl ? 1.13 : 1.15);
      const z = sinT * cosP * shellR * (cosP < 0 ? 1.05 : 0.96);

      verts.push(x, y, z);
      uvs.push(u, v);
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
 * Cohesive Long Silky Flowing Back Hair Mantle for Girl (thick lush volume wrapping cleanly around both ear-sides)
 */
function buildGirlLongHairCurtainGeo(headR: number): THREE.BufferGeometry {
  const segsU = 38; // horizontal arc left..right behind head
  const segsV = 28; // vertical length from upper-back crown down to lower back/waist
  const verts: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const totalLen = headR * 3.92; // long waist-length hair!
  const halfAngle = Math.PI * 0.58; // wraps generously around both ear sides!

  for (let iv = 0; iv <= segsV; iv++) {
    const v = iv / segsV;
    for (let iu = 0; iu <= segsU; iu++) {
      const u = iu / segsU;
      const s = u * 2 - 1; // -1 .. +1
      const angle = s * halfAngle;

      // Soft scalloped natural wave edge along bottom (4 smooth feathered peaks, zero jagged triangles)
      const edgeTaper = 1 - Math.abs(s) * 0.14 + Math.sin(u * Math.PI * 4) * 0.045;
      const curLen = totalLen * edgeTaper;
      const y = -v * curLen;

      // Smooth S-wave body & rich thick flare over both sides and back
      const radiusX = headR * (1.08 + Math.sin(v * Math.PI * 0.72) * 0.40 + v * 0.19);
      const depthZ = headR * (0.54 + Math.sin(v * Math.PI * 0.75) * 0.26 + v * 0.18);
      const breezeX = -Math.pow(v, 1.45) * 0.018;
      const sWaveZ = Math.sin(v * Math.PI * 1.4) * 0.014;

      const x = Math.sin(angle) * radiusX + breezeX;
      const z = -Math.cos(angle) * depthZ - v * 0.026 + sWaveZ;

      verts.push(x, y, z);
      uvs.push(u, v);
    }
  }

  // Outward (-Z) winding for clean BackSide ink silhouette behind hair curtain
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
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Smooth Cohesive Swept Front Bangs Veil for Boy (full thick layered brow fringe -> neat & handsome!)
 */
function buildBoySweptFringeGeo(headR: number): THREE.BufferGeometry {
  const segsU = 30;
  const segsV = 12;
  const verts: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let iv = 0; iv <= segsV; iv++) {
    const v = iv / segsV;
    for (let iu = 0; iu <= segsU; iu++) {
      const u = iu / segsU;
      const s = u * 2 - 1; // -1 .. +1 across forehead
      const angle = s * 1.12; // wide full sweep temple to temple

      // Smooth asymmetrical parted anime fringe depth with 4 gentle soft tips
      const partOffset = Math.sin((u - 0.36) * Math.PI) * 0.011;
      const softTips = Math.sin(u * Math.PI * 5) * 0.0085 * Math.pow(v, 1.3);
      const dropLen = headR * (0.67 - Math.abs(s) * 0.08) + softTips + partOffset * 0.3;

      const y = headR * 0.97 - v * dropLen;
      const r = headR * (1.095 + Math.sin(v * Math.PI) * 0.095 + 0.036 * v);
      const x = Math.sin(angle) * r * 0.94 + v * 0.006;
      const z = Math.cos(angle) * r * 0.95;

      verts.push(x, y, z);
      uvs.push(u, v);
    }
  }

  // Outward (+Z) winding for clean BackSide ink silhouette on swept bangs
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
// ARTICULATED ANIME HANDS & CLEAN STYLISH CASUAL SNEAKERS
// ============================================================================

interface FingerRig3D {
  root: THREE.Group;
  midPivot: THREE.Group;
  distalPivot: THREE.Group;
  baseSpread: number;
  restCurl: number;
}

interface HandRig3D {
  root: THREE.Group;
  thumb: FingerRig3D;
  fingers: FingerRig3D[];
}

function createFingerRig(
  skinMat: THREE.Material,
  len1: number,
  len2: number,
  len3: number,
  rBase: number,
  baseSpread: number,
  restCurl: number
): FingerRig3D {
  const root = new THREE.Group();
  const rMid = rBase * 0.84;
  const rDip = rBase * 0.70;
  const rTip = rBase * 0.54;

  const ph1 = new THREE.Mesh(buildSculptedLimbSegmentGeo(rBase, (rBase + rMid) * 0.5, rMid, 0.5, 8), skinMat);
  ph1.scale.set(1, len1, 1);
  root.add(ph1);

  const midPivot = new THREE.Group();
  midPivot.position.set(0, len1, 0);
  root.add(midPivot);

  midPivot.add(new THREE.Mesh(new THREE.SphereGeometry(rMid * 0.95, 6, 5), skinMat));
  const ph2 = new THREE.Mesh(buildSculptedLimbSegmentGeo(rMid, (rMid + rDip) * 0.5, rDip, 0.5, 8), skinMat);
  ph2.scale.set(1, len2, 1);
  midPivot.add(ph2);

  const distalPivot = new THREE.Group();
  distalPivot.position.set(0, len2, 0);
  midPivot.add(distalPivot);

  distalPivot.add(new THREE.Mesh(new THREE.SphereGeometry(rDip * 0.95, 6, 5), skinMat));
  const ph3 = new THREE.Mesh(buildSculptedLimbSegmentGeo(rDip, (rDip + rTip) * 0.5, rTip, 0.5, 8), skinMat);
  ph3.scale.set(1, len3, 1);
  distalPivot.add(ph3);

  const tipCap = new THREE.Mesh(new THREE.SphereGeometry(rTip, 6, 5), skinMat);
  tipCap.position.set(0, len3, 0);
  distalPivot.add(tipCap);

  return { root, midPivot, distalPivot, baseSpread, restCurl };
}

function createHandRig(
  isGirl: boolean,
  side: 'L' | 'R',
  skinMat: THREE.Material,
  outlineMat: THREE.Material
): HandRig3D {
  const root = new THREE.Group();
  const s = isGirl ? 0.90 : 1.02;
  const mx = side === 'L' ? -1 : 1;

  const palmGeo = new THREE.SphereGeometry(0.0155 * s, 14, 12);
  palmGeo.scale(1.02, 1.24, 0.50);
  const palmMesh = new THREE.Mesh(palmGeo, skinMat);
  palmMesh.position.set(0, 0.015 * s, 0);
  palmMesh.castShadow = true;
  addMeshOutline(palmMesh, outlineMat);
  root.add(palmMesh);

  const thumb = createFingerRig(
    skinMat,
    0.0115 * s,
    0.0095 * s,
    0.0075 * s,
    0.0038 * s,
    0.56 * mx,
    0.42
  );
  thumb.root.position.set(0.013 * s * mx, 0.010 * s, 0.005 * s);
  thumb.root.rotation.z = -0.56 * mx;
  thumb.root.rotation.x = 0.35;
  root.add(thumb.root);

  const fingerSpecs = [
    { x: 0.0105, y: 0.031, l1: 0.013, l2: 0.010, l3: 0.0085, r: 0.0034, spread: -0.11, curl: 0.34 },
    { x: 0.0035, y: 0.034, l1: 0.015, l2: 0.011, l3: 0.0095, r: 0.0035, spread: -0.02, curl: 0.46 },
    { x: -0.0035, y: 0.032, l1: 0.013, l2: 0.010, l3: 0.0085, r: 0.0033, spread: 0.09, curl: 0.58 },
    { x: -0.0105, y: 0.028, l1: 0.010, l2: 0.0085, l3: 0.0075, r: 0.0028, spread: 0.20, curl: 0.70 },
  ];

  const fingers: FingerRig3D[] = fingerSpecs.map((f) => {
    const fg = createFingerRig(
      skinMat,
      f.l1 * s,
      f.l2 * s,
      f.l3 * s,
      f.r * s,
      f.spread * mx,
      f.curl
    );
    fg.root.position.set(f.x * s * mx, f.y * s, 0);
    root.add(fg.root);
    return fg;
  });

  return { root, thumb, fingers };
}

/**
 * Clean Stylish White Casual Sneakers (drop = 0.034 matching baseFloorAnkleY!)
 */
function createAnimeSneakerRig(
  upperMat: THREE.Material,
  soleMat: THREE.Material,
  accentMat: THREE.Material,
  outlineMat: THREE.Material
): THREE.Group {
  const foot = new THREE.Group();
  const drop = 0.034;

  // Ankle collar smoothly meeting jeans cuff
  const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.024, 0.026, 16), upperMat);
  cuff.position.set(0, -0.003, 0);
  cuff.castShadow = true;
  addMeshOutline(cuff, outlineMat);
  foot.add(cuff);

  // Sculpted sneaker upper
  const bodyGeo = new THREE.CapsuleGeometry(0.022, 0.062, 10, 18);
  bodyGeo.rotateX(Math.PI * 0.5);
  bodyGeo.scale(1.04, 0.72, 1.0);
  const body = new THREE.Mesh(bodyGeo, upperMat);
  body.position.set(0, -drop + 0.017, 0.030);
  body.castShadow = true;
  addMeshOutline(body, outlineMat);
  foot.add(body);

  // Accent heel & side trim stripe
  const trimGeo = new THREE.CapsuleGeometry(0.0225, 0.024, 8, 14);
  trimGeo.rotateX(Math.PI * 0.5);
  trimGeo.scale(1.06, 0.45, 1.0);
  const trim = new THREE.Mesh(trimGeo, accentMat);
  trim.position.set(0, -drop + 0.020, 0.008);
  foot.add(trim);

  // Crisp flat rubber sole flush at y = -drop
  const soleGeo = new THREE.CapsuleGeometry(0.023, 0.064, 6, 16);
  soleGeo.rotateX(Math.PI * 0.5);
  soleGeo.scale(1.06, 0.24, 1.0);
  const sole = new THREE.Mesh(soleGeo, soleMat);
  sole.position.set(0, -drop + 0.005, 0.030);
  addMeshOutline(sole, outlineMat);
  foot.add(sole);

  return foot;
}

// ============================================================================
// FULL 2.5D ANIME CEL-SHADED RIG ASSEMBLY (DISTINCT MALE/FEMALE + CLEAN FITS)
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
  chestBone: THREE.Bone;
  pelvisGroup: THREE.Group;
  chestGroup: THREE.Group;
  neckMesh: THREE.Mesh;
  headGroup: THREE.Group;
  eyelidL: THREE.Mesh;
  eyelidR: THREE.Mesh;
  girlHairBackPivot?: THREE.Group;
  girlHairMidPivot?: THREE.Group;
  girlHairStrands?: THREE.Group[];
  boyHairFringe?: THREE.Mesh;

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

function createAnimeArmWithSleeveRig(
  parent: THREE.Group,
  L1: number,
  L2: number,
  isGirl: boolean,
  sleeveMat: THREE.Material,
  skinMat: THREE.Material,
  outlineMat: THREE.Material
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

  // 1) Fitted Sleeve Segment with Deep Rounded Deltoid Shoulder Cap
  const sleeveEnd = isGirl ? L1 + 0.038 : L1 * 0.72;
  const sleeveGeo = buildSleeveOrForearmSkinnedGeo(
    -0.048,
    sleeveEnd,
    L1,
    (y, u) => {
      const cap = y < 0 ? Math.max(0.08, Math.sqrt(Math.max(0.01, 1 - Math.pow(y / -0.048, 2)))) : 1;
      if (isGirl) {
        const deltoid = y < 0.028 ? 0.007 * (1 - Math.max(0, y) / 0.028) : 0;
        const r = (0.028 + deltoid - u * 0.005) * cap;
        return { rx: r, rz: r * 1.06 };
      } else {
        const deltoid = y < 0.034 ? 0.008 * (1 - Math.max(0, y) / 0.034) : 0;
        const cuffRoll = u > 0.86 ? 0.003 : 0;
        const r = (0.037 + deltoid + cuffRoll) * cap;
        return { rx: r, rz: r * 1.06 };
      }
    }
  );
  const sleeveMesh = new THREE.SkinnedMesh(sleeveGeo, sleeveMat);
  sleeveMesh.castShadow = true;
  sleeveMesh.frustumCulled = false;
  parent.add(sleeveMesh);
  sleeveMesh.bind(skeleton);
  addSkinnedOutline(parent, sleeveMesh, outlineMat);

  // 2) Seamless Exposed Warm Forearm Skin Extending Deep Into Palm Wrist
  const armSkinStart = isGirl ? L1 + 0.022 : L1 * 0.58;
  const forearmGeo = buildSleeveOrForearmSkinnedGeo(
    armSkinStart,
    L1 + L2 + 0.008,
    L1,
    (y) => {
      const t = Math.min(1, (y - armSkinStart) / (L1 + L2 - armSkinStart));
      const rTop = isGirl ? 0.0185 : 0.025;
      const rWrist = isGirl ? 0.0125 : 0.0165;
      const r = rTop + (rWrist - rTop) * (t * t * (3 - 2 * t));
      return { rx: r, rz: r * 1.04 };
    }
  );
  const forearmMesh = new THREE.SkinnedMesh(forearmGeo, skinMat);
  forearmMesh.castShadow = true;
  forearmMesh.frustumCulled = false;
  parent.add(forearmMesh);
  forearmMesh.bind(skeleton);
  addSkinnedOutline(parent, forearmMesh, outlineMat);

  return { bone0, bone1, L1, L2 };
}

function createDancerRig3D(
  role: 'boy' | 'girl',
  gradientMap: THREE.DataTexture,
  outlineMatBody: THREE.Material,
  outlineMatThin: THREE.Material,
  maxAnisotropy: number
): DancerRig3D {
  const isGirl = role === 'girl';
  const root = new THREE.Group();

  // Warm Luminous Skin Material
  const faceTex = createAnimeFaceTexture(isGirl);
  faceTex.anisotropy = maxAnisotropy;
  const headSkinMat = new THREE.MeshToonMaterial({
    map: faceTex,
    gradientMap,
  });

  const bodySkinColor = isGirl ? 0xf2b18f : 0xe49a76;
  const bodySkinMat = new THREE.MeshToonMaterial({
    color: bodySkinColor,
    gradientMap,
  });

  // Silky Textured Midnight-Black Hair
  const hairTex = createHairTexture(isGirl);
  hairTex.anisotropy = maxAnisotropy;
  const hairMat = new THREE.MeshToonMaterial({
    map: hairTex,
    gradientMap,
    side: THREE.DoubleSide,
  });

  const hoodieTex = createHoodieClothTexture();
  hoodieTex.anisotropy = maxAnisotropy;
  const girlTopMat = new THREE.MeshToonMaterial({
    map: hoodieTex,
    gradientMap,
    side: THREE.DoubleSide,
  });

  const shirtTex = createPinstripeShirtTexture();
  shirtTex.anisotropy = maxAnisotropy;
  const boyOvershirtMat = new THREE.MeshToonMaterial({
    map: shirtTex,
    gradientMap,
    side: THREE.DoubleSide,
  });

  const boyInnerTeeMat = new THREE.MeshToonMaterial({
    color: 0x1b2334,
    gradientMap,
  });

  const jeansTex = createAnimeJeansTexture(isGirl);
  jeansTex.anisotropy = maxAnisotropy;
  const jeansMat = new THREE.MeshToonMaterial({
    map: jeansTex,
    gradientMap,
  });

  const beltMat = new THREE.MeshToonMaterial({
    color: 0x221b20,
    gradientMap,
  });
  const goldMat = new THREE.MeshToonMaterial({
    color: 0xf4c25e,
    gradientMap,
  });
  const sneakerUpperMat = new THREE.MeshToonMaterial({
    color: 0xf8f6f2,
    gradientMap,
  });
  const sneakerSoleMat = new THREE.MeshToonMaterial({
    color: 0xd8d3cc,
    gradientMap,
  });
  const sneakerAccentMat = new THREE.MeshToonMaterial({
    color: isGirl ? 0xe77438 : 0x37538a,
    gradientMap,
  });

  // Spine 2-Bone Skeleton (YXZ rotation order matches head & choreography yaw!)
  const pelvisBone = new THREE.Bone();
  pelvisBone.rotation.order = 'YXZ';
  pelvisBone.position.set(0, 0, 0);
  const chestBone = new THREE.Bone();
  chestBone.rotation.order = 'YXZ';
  chestBone.position.set(0, 0.230, 0);
  root.add(pelvisBone, chestBone);
  pelvisBone.updateMatrixWorld(true);
  chestBone.updateMatrixWorld(true);
  const torsoSkeleton = new THREE.Skeleton([pelvisBone, chestBone]);

  const pelvisGroup = new THREE.Group();
  pelvisGroup.rotation.order = 'YXZ';
  root.add(pelvisGroup);
  const chestGroup = new THREE.Group();
  chestGroup.rotation.order = 'YXZ';
  root.add(chestGroup);

  // Sculpted shoulder socket joint caps on chestGroup so arms NEVER look detached at any angle!
  const shoulderCapMat = isGirl ? girlTopMat : boyOvershirtMat;
  for (const s of [-1, 1]) {
    const socketGeo = new THREE.SphereGeometry(isGirl ? 0.0285 : 0.0375, 16, 14);
    socketGeo.scale(1.06, 0.96, 1.02);
    const socketMesh = new THREE.Mesh(socketGeo, shoulderCapMat);
    socketMesh.position.set(s * (isGirl ? 0.064 : 0.094), 0.008, 0);
    socketMesh.castShadow = true;
    addMeshOutline(socketMesh, outlineMatThin);
    chestGroup.add(socketMesh);
  }

  // --- DISTINCT MALE / FEMALE TORSO & CLOTHING (ZERO SHIRT-THROUGH-PANTS CLIPPING!) ---
  if (isGirl) {
    // 1) Continuous Anatomical Feminine Torso (hourglass waist, subtle navel, sculpted bust)
    const girlSkinTorso = new THREE.SkinnedMesh(buildGirlAttractiveTorsoSkinGeo(), bodySkinMat);
    girlSkinTorso.castShadow = true;
    girlSkinTorso.frustumCulled = false;
    root.add(girlSkinTorso);
    girlSkinTorso.bind(torsoSkeleton);
    addSkinnedOutline(root, girlSkinTorso, outlineMatThin);

    // 2) Stylish Cropped Burnt-Orange Sweetheart Top (y = 0.136..0.256 -> clears jeans y <= 0.056 cleanly!)
    const croppedTop = new THREE.SkinnedMesh(buildGirlCroppedTopGeo(), girlTopMat);
    croppedTop.castShadow = true;
    croppedTop.frustumCulled = false;
    root.add(croppedTop);
    croppedTop.bind(torsoSkeleton);
    addSkinnedOutline(root, croppedTop, outlineMatBody);
  } else {
    // Boy: Broad V-Taper Athletic Torso — BOTH inner tee & open pinstripe shirt end strictly at belt (y=0.054)!
    const innerTee = new THREE.SkinnedMesh(
      buildBoyAthleticTopGeo(0.052, 0.295, false, 0),
      boyInnerTeeMat
    );
    innerTee.castShadow = true;
    innerTee.frustumCulled = false;
    root.add(innerTee);
    innerTee.bind(torsoSkeleton);
    addSkinnedOutline(root, innerTee, outlineMatThin);

    const overshirt = new THREE.SkinnedMesh(
      buildBoyAthleticTopGeo(0.054, 0.290, true, 0.30),
      boyOvershirtMat
    );
    overshirt.castShadow = true;
    overshirt.frustumCulled = false;
    root.add(overshirt);
    overshirt.bind(torsoSkeleton);
    addSkinnedOutline(root, overshirt, outlineMatBody);

    // Open Shirt Collar Lapels
    const collarCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.042, 0.044, 0.040),
      new THREE.Vector3(-0.046, 0.056, -0.008),
      new THREE.Vector3(0, 0.062, -0.038),
      new THREE.Vector3(0.046, 0.056, -0.008),
      new THREE.Vector3(0.042, 0.044, 0.040),
    ]);
    const lapel = new THREE.Mesh(
      buildTaperedCurveGeo(collarCurve, (t) => 0.011 * (0.65 + 0.35 * Math.sin(t * Math.PI)), 18, 8),
      boyOvershirtMat
    );
    addMeshOutline(lapel, outlineMatThin);
    chestGroup.add(lapel);
  }

  // Crisp Waist Belt + Buckle on Pelvis (cleanly frames jeans waistband & hides waist transitions)
  const beltGeo = new THREE.CylinderGeometry(
    isGirl ? 0.074 : 0.097,
    isGirl ? 0.076 : 0.098,
    0.016,
    28
  );
  beltGeo.scale(1.0, 1.0, isGirl ? 0.72 : 0.69);
  const beltMesh = new THREE.Mesh(beltGeo, beltMat);
  beltMesh.position.set(0, 0.053, 0);
  addMeshOutline(beltMesh, outlineMatThin);
  pelvisGroup.add(beltMesh);

  const buckle = new THREE.Mesh(
    new THREE.BoxGeometry(0.022, 0.015, 0.008),
    isGirl ? goldMat : sneakerSoleMat
  );
  buckle.position.set(0, 0.053, isGirl ? 0.055 : 0.068);
  addMeshOutline(buckle, outlineMatThin);
  pelvisGroup.add(buckle);

  // --- CLEAN SEAMLESS 5-BONE JEANS (hipW = 0.056 matching danceChoreography!) ---
  const hipW = 0.056;
  const legL1 = 0.24;
  const legL2 = 0.23;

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

  const jeansGeo = buildCleanSeamlessJeansGeo(hipW, legL1, legL2, isGirl);
  const jeansMesh = new THREE.SkinnedMesh(jeansGeo, jeansMat);
  jeansMesh.castShadow = true;
  jeansMesh.frustumCulled = false;
  root.add(jeansMesh);
  jeansMesh.bind(new THREE.Skeleton([bPelvis, bThighL, bCalfL, bThighR, bCalfR]));
  addSkinnedOutline(root, jeansMesh, outlineMatBody);

  const pantsBones = {
    pelvis: bPelvis,
    thighL: bThighL,
    calfL: bCalfL,
    thighR: bThighR,
    calfR: bCalfR,
    L1: legL1,
    L2: legL2,
  };

  // --- NECK & ATTRACTIVE SCULPTED HEAD ---
  const neckGeo = buildSculptedLimbSegmentGeo(
    isGirl ? 0.020 : 0.027,
    isGirl ? 0.017 : 0.024,
    isGirl ? 0.017 : 0.024,
    0.55,
    14
  );
  const neckMesh = new THREE.Mesh(neckGeo, bodySkinMat);
  neckMesh.castShadow = true;
  addMeshOutline(neckMesh, outlineMatThin);
  root.add(neckMesh);

  const headGroup = new THREE.Group();
  root.add(headGroup);

  const headR = isGirl ? 0.075 : 0.076;
  const headMesh = new THREE.Mesh(buildAnimeHeadGeo(isGirl, headR), headSkinMat);
  headMesh.castShadow = true;
  addMeshOutline(headMesh, outlineMatThin);
  headGroup.add(headMesh);

  for (const s of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(headR * 0.14, 12, 10), bodySkinMat);
    ear.scale.set(0.35, 1.10, 0.62);
    ear.position.set(s * headR * 0.88, -headR * 0.06, -headR * 0.09);
    addMeshOutline(ear, outlineMatThin);
    headGroup.add(ear);

    if (isGirl) {
      const hoop = new THREE.Mesh(new THREE.TorusGeometry(0.0055, 0.0014, 8, 16), goldMat);
      hoop.rotation.y = Math.PI * 0.5;
      hoop.position.set(s * headR * 0.90, -headR * 0.19, -headR * 0.08);
      headGroup.add(hoop);
    }
  }

  // Luminous Expressive Anime Eyes
  const eyeTex = createAnimeEyeTexture(isGirl);
  eyeTex.anisotropy = maxAnisotropy;
  const eyeMat = new THREE.MeshBasicMaterial({ map: eyeTex });

  const eyeSep = headR * 0.36;
  const eyeY = headR * 0.07;
  const eyeZ = headR * 0.81;
  const eyeR = headR * (isGirl ? 0.182 : 0.165);

  const makeEye = (s: number) => {
    const eyeBall = new THREE.Mesh(new THREE.SphereGeometry(eyeR, 20, 16), eyeMat);
    eyeBall.rotation.y = -Math.PI * 0.5 + s * 0.14;
    eyeBall.scale.set(1.0, isGirl ? 1.16 : 1.05, 0.42);
    eyeBall.position.set(s * eyeSep, eyeY, eyeZ);
    headGroup.add(eyeBall);

    const lidGeo = new THREE.SphereGeometry(eyeR * 1.05, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.50);
    const lid = new THREE.Mesh(lidGeo, bodySkinMat);
    lid.scale.set(1.0, isGirl ? 1.16 : 1.05, 0.44);
    lid.position.set(s * eyeSep, eyeY, eyeZ);
    lid.rotation.order = 'YXZ';
    lid.rotation.set(-0.98, s * 0.14, -s * 0.08);
    headGroup.add(lid);

    return { lid };
  };

  const eyeL = makeEye(-1);
  const eyeRData = makeEye(1);

  // --- LONGER, SMOOTHER, COHESIVE SILKY HAIR (ZERO MESSY WIREFRAME CLUTTER!) ---
  const scalpCrown = new THREE.Mesh(buildAnimeCrownGeo(isGirl, headR), hairMat);
  scalpCrown.castShadow = true;
  addMeshOutline(scalpCrown, outlineMatThin);
  headGroup.add(scalpCrown);

  let girlHairBackPivot: THREE.Group | undefined;
  let girlHairMidPivot: THREE.Group | undefined;
  let girlHairStrands: THREE.Group[] | undefined;
  let boyHairFringe: THREE.Mesh | undefined;

  if (isGirl) {
    // Rich Swept Side-Parted Curtain Bangs + Temple Framing Wisps
    const bangDefs = [
      { x: -0.010, y: 0.074, z: 0.053, tipX: -0.068, tipY: -0.036, tipZ: 0.052, w: 0.028 },
      { x: 0.010, y: 0.074, z: 0.053, tipX: 0.068, tipY: -0.036, tipZ: 0.052, w: 0.028 },
      { x: -0.024, y: 0.070, z: 0.044, tipX: -0.074, tipY: -0.042, tipZ: 0.032, w: 0.020 },
      { x: 0.024, y: 0.070, z: 0.044, tipX: 0.074, tipY: -0.042, tipZ: 0.032, w: 0.020 },
      { x: -0.005, y: 0.076, z: 0.056, tipX: 0.010, tipY: 0.026, tipZ: 0.072, w: 0.013 },
    ];
    for (const bd of bangDefs) {
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(bd.x, bd.y, bd.z),
        new THREE.Vector3((bd.x + bd.tipX) * 0.52, (bd.y + bd.tipY) * 0.56, Math.max(bd.z, bd.tipZ) + 0.010),
        new THREE.Vector3(bd.tipX, bd.tipY, bd.tipZ),
      ]);
      const strand = new THREE.Mesh(
        buildAnimeStrandBladeGeo(
          curve,
          (t) => bd.w * (1 - Math.pow(t, 1.65) * 0.88),
          (t) => bd.w * 0.36 * (1 - t * 0.76),
          14
        ),
        hairMat
      );
      addMeshOutline(strand, outlineMatThin);
      headGroup.add(strand);
    }

    // Main Long Waist-Length Cohesive Flowing Back Hair Curtain + Inner Thick Volume Layer
    girlHairBackPivot = new THREE.Group();
    girlHairBackPivot.position.set(0, headR * 0.38, -headR * 0.14);
    headGroup.add(girlHairBackPivot);

    const curtainGeo = buildGirlLongHairCurtainGeo(headR);
    const backCurtain = new THREE.Mesh(curtainGeo, hairMat);
    backCurtain.castShadow = true;
    addMeshOutline(backCurtain, outlineMatThin);
    girlHairBackPivot.add(backCurtain);

    const underCurtain = new THREE.Mesh(curtainGeo, hairMat);
    underCurtain.scale.set(1.05, 0.88, 1.07);
    underCurtain.position.set(0, 0.004, -0.008);
    girlHairBackPivot.add(underCurtain);

    girlHairMidPivot = new THREE.Group();
    girlHairMidPivot.position.set(0, -headR * 0.95, 0);
    girlHairBackPivot.add(girlHairMidPivot);

    // 3 Lush Thick Overlapping Side-Ear & Cheek Framing Locks per side — ALL rooted cleanly at TOP CROWN PARTING!
    girlHairStrands = [];
    for (const side of [-1, 1] as const) {
      const addSideLock = (
        anchor: [number, number, number],
        pts: [number, number, number][],
        maxW: number,
        maxTh: number
      ) => {
        const pivot = new THREE.Group();
        pivot.position.set(anchor[0], anchor[1], anchor[2]);
        const curve = new THREE.CatmullRomCurve3(pts.map(([x, y, z]) => new THREE.Vector3(x, y, z)));
        const mesh = new THREE.Mesh(
          buildAnimeStrandBladeGeo(
            curve,
            (t) => maxW * (0.86 + Math.sin(t * Math.PI * 0.65) * 0.28) * (1 - Math.pow(t, 1.85) * 0.86),
            (t) => maxTh * (1 - t * 0.70),
            20
          ),
          hairMat
        );
        mesh.castShadow = true;
        addMeshOutline(mesh, outlineMatThin);
        pivot.add(mesh);
        headGroup.add(pivot);
        girlHairStrands!.push(pivot);
      };

      // 1) Lush outer temple-to-chest drape covering ear rim
      addSideLock(
        [side * headR * 0.28, headR * 0.94, headR * 0.16],
        [
          [0, 0, 0],
          [side * headR * 0.56, -headR * 0.26, headR * 0.10],
          [side * headR * 0.72, -headR * 0.96, headR * 0.12],
          [side * headR * 0.64, -headR * 1.98, headR * 0.20],
          [side * headR * 0.42, -headR * 2.95, headR * 0.16],
        ],
        0.029,
        0.0115
      );

      // 2) Thick ear-side fullness lock draping directly along both ear sides & jawline
      addSideLock(
        [side * headR * 0.34, headR * 0.90, -headR * 0.04],
        [
          [0, 0, 0],
          [side * headR * 0.58, -headR * 0.32, 0.0],
          [side * headR * 0.66, -headR * 1.04, headR * 0.02],
          [side * headR * 0.58, -headR * 2.02, -headR * 0.04],
          [side * headR * 0.44, -headR * 2.90, -headR * 0.10],
        ],
        0.028,
        0.011
      );

      // 3) Soft inner cheek-framing ear-side lock
      addSideLock(
        [side * headR * 0.24, headR * 0.92, headR * 0.24],
        [
          [0, 0, 0],
          [side * headR * 0.48, -headR * 0.28, headR * 0.14],
          [side * headR * 0.58, -headR * 0.98, headR * 0.18],
          [side * headR * 0.48, -headR * 1.88, headR * 0.22],
          [side * headR * 0.32, -headR * 2.65, headR * 0.18],
        ],
        0.023,
        0.0095
      );
    }
  } else {
    // Boy: Thick Cohesive Swept Layered Bangs Veil + Temple Side Locks + Fuller Tapered Nape Curtain
    boyHairFringe = new THREE.Mesh(buildBoySweptFringeGeo(headR), hairMat);
    boyHairFringe.castShadow = true;
    addMeshOutline(boyHairFringe, outlineMatThin);
    headGroup.add(boyHairFringe);

    // Neat thick temple-to-sideburn locks rooted cleanly at upper crown
    for (const side of [-1, 1] as const) {
      const sideCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(side * headR * 0.42, headR * 0.88, headR * 0.10),
        new THREE.Vector3(side * headR * 0.86, headR * 0.38, headR * 0.12),
        new THREE.Vector3(side * headR * 0.92, -headR * 0.06, headR * 0.08),
        new THREE.Vector3(side * headR * 0.84, -headR * 0.34, headR * 0.06),
      ]);
      const sideLock = new THREE.Mesh(
        buildAnimeStrandBladeGeo(
          sideCurve,
          (t) => 0.018 * (1 - Math.pow(t, 1.7) * 0.72),
          (t) => 0.008 * (1 - t * 0.60),
          12
        ),
        hairMat
      );
      addMeshOutline(sideLock, outlineMatThin);
      headGroup.add(sideLock);
    }

    // Thick layered nape curtain behind neck
    const napeCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, headR * 0.28, -headR * 0.74),
      new THREE.Vector3(0, -headR * 0.20, -headR * 0.89),
      new THREE.Vector3(0, -headR * 0.66, -headR * 0.80),
    ]);
    const napeHair = new THREE.Mesh(
      buildAnimeStrandBladeGeo(
        napeCurve,
        (t) => headR * 0.84 * (1 - Math.pow(t, 1.8) * 0.70),
        (t) => 0.016 * (1 - t * 0.62),
        14
      ),
      hairMat
    );
    addMeshOutline(napeHair, outlineMatThin);
    headGroup.add(napeHair);
  }

  // --- SLEEVED ARMS + BARE FOREARMS + ARTICULATED HANDS + CLEAN SNEAKERS ---
  const armL1 = 0.175;
  const armL2 = 0.165;
  const sleeveMat = isGirl ? girlTopMat : boyOvershirtMat;

  const armL = createAnimeArmWithSleeveRig(root, armL1, armL2, isGirl, sleeveMat, bodySkinMat, outlineMatThin);
  const armR = createAnimeArmWithSleeveRig(root, armL1, armL2, isGirl, sleeveMat, bodySkinMat, outlineMatThin);

  const handL = createHandRig(isGirl, 'L', bodySkinMat, outlineMatThin);
  root.add(handL.root);
  const handR = createHandRig(isGirl, 'R', bodySkinMat, outlineMatThin);
  root.add(handR.root);

  if (isGirl) {
    // Delicate golden bangles at wrists
    for (const h of [handL, handR]) {
      const bangle = new THREE.Mesh(new THREE.TorusGeometry(0.0145, 0.0018, 8, 18), goldMat);
      bangle.rotation.x = Math.PI * 0.5;
      bangle.position.set(0, -0.004, 0);
      h.root.add(bangle);
    }
  }

  const footL = createAnimeSneakerRig(sneakerUpperMat, sneakerSoleMat, sneakerAccentMat, outlineMatThin);
  const footR = createAnimeSneakerRig(sneakerUpperMat, sneakerSoleMat, sneakerAccentMat, outlineMatThin);
  root.add(footL, footR);

  return {
    role,
    root,
    pelvisBone,
    chestBone,
    pelvisGroup,
    chestGroup,
    neckMesh,
    headGroup,
    eyelidL: eyeL.lid,
    eyelidR: eyeRData.lid,
    girlHairBackPivot,
    girlHairMidPivot,
    girlHairStrands,
    boyHairFringe,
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
// GOLDEN-HOUR ANIME PARK STREET ENVIRONMENT (SKY + TREES + HEDGES + SUNLIT ROAD)
// ============================================================================

function buildGoldenHourAnimeEnvironment(
  scene: THREE.Scene,
  gradientMap: THREE.DataTexture,
  outlineMat: THREE.Material,
  maxAnisotropy: number
) {
  // 1) Sunset Gradient Sky Cyclorama Wall
  const skyTex = createSunsetSkyTexture();
  skyTex.anisotropy = maxAnisotropy;
  const skyGeo = new THREE.CylinderGeometry(8.5, 8.5, 6.4, 48, 1, true, Math.PI * 0.35, Math.PI * 1.3);
  const skyMat = new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide });
  const skyMesh = new THREE.Mesh(skyGeo, skyMat);
  skyMesh.position.set(0, 2.2, 0.2);
  scene.add(skyMesh);

  // 2) Sunlit Dark Asphalt Road Floor (receives crisp directional anime shadows!)
  const roadTex = createSunsetRoadTexture();
  roadTex.anisotropy = maxAnisotropy;
  const roadMat = new THREE.MeshToonMaterial({
    map: roadTex,
    gradientMap,
  });
  const roadFloor = new THREE.Mesh(new THREE.PlaneGeometry(14, 7.5), roadMat);
  roadFloor.rotation.x = -Math.PI * 0.5;
  roadFloor.position.set(0, 0, 0.6);
  roadFloor.receiveShadow = true;
  scene.add(roadFloor);

  // Foreground cream crosswalk stripe edge like bottom of photo
  const stripeMat = new THREE.MeshBasicMaterial({ color: 0xf7e3bd });
  const stripe = new THREE.Mesh(new THREE.PlaneGeometry(12, 0.055), stripeMat);
  stripe.rotation.x = -Math.PI * 0.5;
  stripe.position.set(0, 0.002, 0.92);
  scene.add(stripe);

  // 3) Raised Golden-Amber Sidewalk & Curb Behind Dancers
  const curbMat = new THREE.MeshToonMaterial({ color: 0xc27e38, gradientMap });
  const sidewalkMat = new THREE.MeshToonMaterial({ color: 0xe6af60, gradientMap });
  const curb = new THREE.Mesh(new THREE.BoxGeometry(12, 0.08, 0.14), curbMat);
  curb.position.set(0, 0.04, -0.78);
  curb.receiveShadow = true;
  scene.add(curb);

  const sidewalk = new THREE.Mesh(new THREE.BoxGeometry(12, 0.075, 0.85), sidewalkMat);
  sidewalk.position.set(0, 0.038, -1.25);
  sidewalk.receiveShadow = true;
  scene.add(sidewalk);

  // 4) Olive-Green Park Hedge Bushes Lining the Sidewalk
  const bushMat = new THREE.MeshToonMaterial({ color: 0x6c7741, gradientMap });
  const bushGroup = new THREE.Group();
  for (let i = -14; i <= 14; i++) {
    const bx = i * 0.34 + Math.sin(i * 2.1) * 0.06;
    const br = 0.22 + (Math.abs(i * 7) % 4) * 0.035;
    const puff = new THREE.Mesh(new THREE.SphereGeometry(br, 14, 12), bushMat);
    puff.scale.set(1.25, 0.88, 0.95);
    puff.position.set(bx, 0.16 + br * 0.45, -1.58 - (i % 2) * 0.12);
    addMeshOutline(puff, outlineMat);
    bushGroup.add(puff);
  }
  scene.add(bushGroup);

  // 5) Silhouetted Branching Tree Canopy Reaching Overhead Across the Golden Sky!
  const treeMat = new THREE.MeshBasicMaterial({ color: 0x332b30 });
  const treeGroup = new THREE.Group();
  const buildBranch = (pts: [number, number, number][], rBase: number, rTip: number) => {
    const curve = new THREE.CatmullRomCurve3(pts.map(([x, y, z]) => new THREE.Vector3(x, y, z)));
    const mesh = new THREE.Mesh(
      buildTaperedCurveGeo(curve, (t) => rBase * (1 - t) + rTip * t, 18, 8),
      treeMat
    );
    treeGroup.add(mesh);
  };

  // Main sturdy tree trunk right-center back, curving gracefully over the sky!
  buildBranch([[0.58, 0.05, -2.15], [0.55, 0.72, -2.10], [0.48, 1.38, -2.02], [0.38, 2.05, -1.96]], 0.12, 0.045);
  // Sweeping main boughs reaching left & right across upper frame
  buildBranch([[0.50, 1.25, -2.04], [-0.15, 1.56, -1.98], [-0.95, 1.92, -1.92], [-1.75, 2.25, -1.88]], 0.045, 0.008);
  buildBranch([[0.46, 1.48, -2.00], [0.10, 1.85, -1.96], [-0.48, 2.24, -1.90], [-1.15, 2.55, -1.85]], 0.036, 0.006);
  buildBranch([[0.52, 1.30, -2.02], [1.05, 1.66, -1.96], [1.68, 2.02, -1.90], [2.25, 2.28, -1.86]], 0.042, 0.007);
  buildBranch([[0.44, 1.62, -1.98], [0.78, 2.05, -1.92], [1.22, 2.48, -1.86]], 0.030, 0.005);

  // Delicate secondary silhouetted twigs fanning across sky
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

  // Secondary distant park tree silhouette on left
  buildBranch([[-1.45, 0.05, -2.55], [-1.35, 0.95, -2.50], [-1.15, 1.78, -2.42]], 0.075, 0.025);
  buildBranch([[-1.30, 1.22, -2.48], [-0.72, 1.56, -2.42], [-0.25, 1.88, -2.38]], 0.026, 0.004);
  buildBranch([[-1.25, 1.45, -2.45], [-1.65, 1.88, -2.40], [-2.05, 2.15, -2.36]], 0.024, 0.004);

  scene.add(treeGroup);
}

// ============================================================================
// KINEMATIC RIG POSE APPLICATION
// ============================================================================

function orientSegment(mesh: THREE.Object3D, pA: Vec3, pB: Vec3, offset: Vec3) {
  _vA.set(pA.x + offset.x, pA.y + offset.y, pA.z + offset.z);
  _vB.set(pB.x + offset.x, pB.y + offset.y, pB.z + offset.z);
  _vDir.subVectors(_vB, _vA);
  const len = _vDir.length();
  if (len < 0.0005) return;
  _vDir.divideScalar(len);
  mesh.position.copy(_vA);
  mesh.scale.y = len;
  mesh.quaternion.setFromUnitVectors(_vUp, _vDir);
}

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

function updateHandRig(
  hand: HandRig3D,
  elbow: Vec3,
  wrist: Vec3,
  offset: Vec3,
  facingYaw: number,
  mudra: DancerSkeletonPose['handMudra'],
  tSec: number,
  isPlaying: boolean
) {
  _vA.set(elbow.x + offset.x, elbow.y + offset.y, elbow.z + offset.z);
  _vB.set(wrist.x + offset.x, wrist.y + offset.y, wrist.z + offset.z);
  _vDir.subVectors(_vB, _vA).normalize();

  _vFwd.set(Math.sin(facingYaw), 0, Math.cos(facingYaw));
  _vRight.crossVectors(_vDir, _vFwd).normalize();
  if (_vRight.lengthSq() < 0.01) _vRight.set(1, 0, 0);
  _vFwd.crossVectors(_vRight, _vDir).normalize();
  _mRot.makeBasis(_vRight, _vDir, _vFwd);
  hand.root.position.copy(_vB);
  hand.root.quaternion.setFromRotationMatrix(_mRot);

  const liveWave = isPlaying ? 1 : 0.25;
  for (let i = 0; i < hand.fingers.length; i++) {
    const f = hand.fingers[i];
    const wave = Math.sin(tSec * 4.4 - i * 0.55) * 0.14 * liveWave;
    let spread = f.baseSpread;
    let curl = f.restCurl + wave;

    if (mudra === 'open_flare') {
      spread *= 1.45;
      curl = 0.20 + i * 0.08 + wave * 0.8;
    } else if (mudra === 'mudra') {
      if (i === 0) {
        spread = -0.04;
        curl = 0.62;
      } else {
        spread *= 1.3;
        curl = 0.16 + i * 0.15 + wave * 0.7;
      }
    } else if (mudra === 'point') {
      if (i === 0) {
        spread = 0;
        curl = 0.10;
      } else {
        spread *= 0.25;
        curl = 1.05;
      }
    } else if (mudra === 'fist_groove') {
      spread *= 0.20;
      curl = 1.15;
    }

    f.root.rotation.z = -spread;
    f.root.rotation.x = curl * 0.55;
    f.midPivot.rotation.x = curl * 0.75;
    f.distalPivot.rotation.x = curl * 0.65;
  }

  const tCurl = mudra === 'fist_groove' ? 0.85 : mudra === 'mudra' ? 0.58 : 0.36;
  hand.thumb.root.rotation.x = tCurl * 0.75;
  hand.thumb.midPivot.rotation.x = tCurl * 0.70;
  hand.thumb.distalPivot.rotation.x = tCurl * 0.55;
}

const _neckTopScratch: Vec3 = { x: 0, y: 0, z: 0 };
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
  rig.pelvisBone.rotation.set(
    pose.torsoLeanZ * 0.35,
    pose.facingYaw - pose.torsoTwist * 0.25,
    -pose.torsoLeanX * 0.45
  );
  placeJoint(rig.pelvisGroup, pose.pelvis, offset);
  rig.pelvisGroup.rotation.copy(rig.pelvisBone.rotation);

  placeJoint(rig.chestBone, pose.chest, offset);
  rig.chestBone.rotation.set(
    pose.torsoLeanZ,
    pose.facingYaw + pose.torsoTwist * 0.55,
    -pose.torsoLeanX * 0.75
  );
  placeJoint(rig.chestGroup, pose.chest, offset);
  rig.chestGroup.rotation.copy(rig.chestBone.rotation);

  _neckTopScratch.x = pose.head.x;
  _neckTopScratch.y = pose.head.y - 0.032;
  _neckTopScratch.z = pose.head.z - 0.008;
  orientSegment(rig.neckMesh, pose.chest, _neckTopScratch, offset);

  placeJoint(rig.headGroup, pose.head, offset);
  rig.headGroup.rotation.order = 'YXZ';
  rig.headGroup.rotation.set(pose.headNod, pose.facingYaw, -pose.headTilt);

  const blinkCycle = (tSec * 0.85 + (rig.role === 'girl' ? 1.7 : 0.3)) % 3.8;
  const blinkAmt = blinkCycle > 3.66 ? Math.sin(((blinkCycle - 3.66) / 0.14) * Math.PI) : 0;
  const lidAngle = -0.95 + blinkAmt * 0.96;
  rig.eyelidL.rotation.x = lidAngle;
  rig.eyelidR.rotation.x = lidAngle;

  // Flowing Wind Hair Spring Physics
  const safeDt = Math.min(0.045, Math.max(0.002, dt));
  _vA.copy(rig.headGroup.position);
  if (!rig.hairInit) {
    rig.hairInit = true;
    rig.prevHeadPos.copy(_vA);
    rig.prevYaw = pose.facingYaw;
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

    _qYaw.setFromAxisAngle(_vUp, -pose.facingYaw);
    _vMid.copy(rig.headVel).applyQuaternion(_qYaw);

    if (rig.boyHairFringe) {
      const bounce = -_vMid.y * 0.04 + Math.sin(tSec * 3.4) * (isPlaying ? 0.018 : 0.006);
      rig.boyHairFringe.rotation.x = bounce;
    }

    if (rig.girlHairBackPivot && rig.girlHairMidPivot) {
      // Natural sunset breeze sweeping long hair gracefully & flaring cleanly during turns!
      const breeze = -0.11 + Math.sin(tSec * 2.1) * 0.07 + Math.sin(tSec * 3.7) * 0.035;
      const spinFlare = Math.min(0.55, Math.abs(rig.yawVel) * 0.06);
      const targetSwayZ =
        -_vMid.x * 0.28 - rig.yawVel * 0.055 + breeze + (isPlaying ? Math.sin(tSec * 2.9) * 0.06 : 0);
      const targetLiftX =
        0.22 +
        spinFlare * 0.72 +
        Math.max(-0.04, -_vMid.y * 0.22 + _vMid.z * 0.24) +
        (isPlaying ? Math.sin(tSec * 4.2) * 0.05 : 0.025);

      const accZ = (targetSwayZ - rig.hairSwayZ) * 58 - rig.hairSwayZVel * 7.8;
      rig.hairSwayZVel += accZ * safeDt;
      rig.hairSwayZ = Math.max(-0.62, Math.min(0.62, rig.hairSwayZ + rig.hairSwayZVel * safeDt));

      const accX = (targetLiftX - rig.hairLiftX) * 54 - rig.hairLiftXVel * 7.8;
      rig.hairLiftXVel += accX * safeDt;
      rig.hairLiftX = Math.max(0.08, Math.min(0.75, rig.hairLiftX + rig.hairLiftXVel * safeDt));

      rig.girlHairBackPivot.rotation.z = rig.hairSwayZ * 0.52;
      rig.girlHairBackPivot.rotation.x = rig.hairLiftX * 0.44;

      if (rig.girlHairStrands) {
        const amp = isPlaying ? 0.08 : 0.03;
        for (let i = 0; i < rig.girlHairStrands.length; i++) {
          const st = rig.girlHairStrands[i];
          st.rotation.x = rig.hairLiftX * 0.22 + Math.sin(tSec * 3.4 + i * 0.9) * amp;
          st.rotation.z = rig.hairSwayZ * 0.25 + Math.cos(tSec * 2.9 + i * 0.9) * amp * 0.7;
        }
      }
    }
  }

  // Arms Anchored Concentrically Inside Torso Shoulder Socket Caps -> ZERO Detachment!
  const tuckFrac = 0.18;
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

  // Continuous 5-Bone Jeans Legs for BOTH Girl & Boy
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

  updateHandRig(rig.handL, pose.elbowL, pose.wristL, offset, pose.facingYaw, pose.handMudra, tSec, isPlaying);
  updateHandRig(rig.handR, pose.elbowR, pose.wristR, offset, pose.facingYaw, pose.handMudra, tSec, isPlaying);

  placeJoint(rig.footL, pose.ankleL, offset);
  rig.footL.rotation.order = 'YXZ';
  rig.footL.rotation.set(pose.footPitchL, pose.facingYaw + 0.14, 0);

  placeJoint(rig.footR, pose.ankleR, offset);
  rig.footR.rotation.order = 'YXZ';
  rig.footR.rotation.set(pose.footPitchR, pose.facingYaw - 0.14, 0);
}

// ============================================================================
// 3D ANIME SUNSET STREET STAGE CONTROLLER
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

  const renderer = new THREE.WebGLRenderer({
    antialias: !isSoftwareGl,
    powerPreference: 'high-performance',
    alpha: false,
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NoToneMapping;
  renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = !isSoftwareGl;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.domElement.style.display = 'block';
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xf8dfb2);
  scene.fog = new THREE.FogExp2(0xf6daaa, 0.035);

  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 30);

  // Warm Golden-Hour Anime Lighting (sunlight from upper-right casting crisp anime shadows leftward!)
  const hemiLight = new THREE.HemisphereLight(0xffedd0, 0x736c82, 0.95);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(0xffe5bd, 1.35);
  keyLight.position.set(2.4, 2.3, 1.8);
  keyLight.castShadow = !isSoftwareGl;
  keyLight.shadow.mapSize.width = isSoftwareGl ? 1024 : 2048;
  keyLight.shadow.mapSize.height = isSoftwareGl ? 1024 : 2048;
  keyLight.shadow.camera.near = 0.5;
  keyLight.shadow.camera.far = 10;
  keyLight.shadow.camera.left = -1.6;
  keyLight.shadow.camera.right = 1.6;
  keyLight.shadow.camera.top = 1.6;
  keyLight.shadow.camera.bottom = -0.6;
  keyLight.shadow.bias = -0.0005;
  keyLight.shadow.normalBias = 0.02;
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0xffbe6b, 0.65);
  rimLight.position.set(-1.5, 1.8, -2.2);
  scene.add(rimLight);

  const maxAniso = renderer.capabilities.getMaxAnisotropy();
  const gradientMap = createAnimeToonGradientMap();
  const outlineMatBody = createOutlineMaterial(0.0026, 0x16141e);
  const outlineMatThin = createOutlineMaterial(0.0017, 0x16141e);

  // Build Golden-Hour Sunset Park Street Backdrop & Trees
  buildGoldenHourAnimeEnvironment(scene, gradientMap, outlineMatThin, maxAniso);

  // Soft Grounded Cast Shadow Ellipses (works cleanly on both GPU & software WebGL!)
  const shadowCanvas = document.createElement('canvas');
  shadowCanvas.width = 128;
  shadowCanvas.height = 128;
  const sCtx = shadowCanvas.getContext('2d')!;
  const sg = sCtx.createRadialGradient(64, 64, 8, 64, 64, 60);
  sg.addColorStop(0, 'rgba(20, 22, 42, 0.62)');
  sg.addColorStop(0.65, 'rgba(20, 22, 42, 0.25)');
  sg.addColorStop(1, 'rgba(20, 22, 42, 0)');
  sCtx.fillStyle = sg;
  sCtx.fillRect(0, 0, 128, 128);
  const contactTex = new THREE.CanvasTexture(shadowCanvas);
  const contactMat = new THREE.MeshBasicMaterial({
    map: contactTex,
    transparent: true,
    depthWrite: false,
  });

  const boyShadow = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.28), contactMat);
  boyShadow.rotation.x = -Math.PI * 0.5;
  boyShadow.position.y = 0.003;
  scene.add(boyShadow);

  const girlShadow = new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.30), contactMat);
  girlShadow.rotation.x = -Math.PI * 0.5;
  girlShadow.position.y = 0.003;
  scene.add(girlShadow);

  // Warm Golden Sunset Dust Motes Drifting Gently in the Evening Air
  const moteCount = 34;
  const moteGeo = new THREE.SphereGeometry(0.0045, 6, 5);
  const moteMat = new THREE.MeshBasicMaterial({
    color: 0xfff3d4,
    transparent: true,
    opacity: 0.55,
  });
  const motes = new THREE.InstancedMesh(moteGeo, moteMat, moteCount);
  motes.frustumCulled = false;
  scene.add(motes);
  const moteDummy = new THREE.Object3D();

  const boyRig = createDancerRig3D('boy', gradientMap, outlineMatBody, outlineMatThin, maxAniso);
  const girlRig = createDancerRig3D('girl', gradientMap, outlineMatBody, outlineMatThin, maxAniso);
  scene.add(boyRig.root);
  scene.add(girlRig.root);

  if (!isSoftwareGl) {
    renderer.compile(scene, camera);
  }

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

      // Shadows drift slightly left from sunlit direction
      boyShadow.position.x = boyOffset.x + boyPose.pelvis.x * 0.5 - 0.05;
      boyShadow.position.z = boyOffset.z + boyPose.pelvis.z * 0.5;
      girlShadow.position.x = girlOffset.x + girlPose.pelvis.x * 0.5 - 0.05;
      girlShadow.position.z = girlOffset.z + girlPose.pelvis.z * 0.5;

      const sAccent = STYLE_ACCENTS[style];
      keyLight.color.setHex(sAccent.keyWarmth);
      rimLight.color.setHex(sAccent.rimColor);
      rimLight.intensity = isPlaying
        ? (0.62 + liveEnergy * 0.30 + camState.beatPulse * 0.25) * sAccent.rimBoost
        : 0.55;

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

      const aspect = camera.aspect || 1;
      const distBase = aspect < 0.85 ? 3.10 : aspect < 1.2 ? 2.50 : 2.18;
      const dist = distBase / camState.zoom;
      const targetY = 0.50 + camState.panY;

      const cx = camState.panX + Math.sin(camState.yaw) * Math.cos(camState.pitch) * dist;
      const cy = targetY + Math.sin(camState.pitch) * dist + 0.14;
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
            const std = m as THREE.MeshToonMaterial;
            std.map?.dispose();
            std.gradientMap?.dispose();
            m.dispose();
          };
          if (Array.isArray(mesh.material)) {
            mesh.material.forEach(disposeMat);
          } else if (mesh.material) {
            disposeMat(mesh.material);
          }
        }
      });
      gradientMap.dispose();
      contactTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    },
  };
}
