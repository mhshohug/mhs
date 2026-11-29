export type DanceStyle = 'indian' | 'hiphop' | 'freestyle' | 'classic';

export type DuetMode =
  | 'sync'
  | 'mirror'
  | 'call_response'
  | 'partner_orbit'
  | 'boy_lead'
  | 'girl_lead';

export type DanceCameraMode =
  | 'wide_two_shot'
  | 'medium_groove'
  | 'closeup_duo'
  | 'low_hero'
  | 'orbit_pan'
  | 'drop_zoom'
  | 'side_angle';

export type DanceEmotion = 'romantic' | 'sad' | 'joyful' | 'energetic';

export type DanceStoryAction =
  | 'romantic_gaze'
  | 'hand_hold_sway'
  | 'underarm_twirl'
  | 'sad_longing'
  | 'heart_confession'
  | 'playful_tease'
  | 'celebration_sync'
  | 'orbit_circle';

export interface DanceSectionCue {
  startSec: number;
  endSec: number;
  label: string;
  style: DanceStyle;
  energy: number;
  tempoMultiplier: 0.5 | 1 | 2;
  boyMoveIndex: number;
  girlMoveIndex: number;
  altBoyMoveIndex: number;
  altGirlMoveIndex: number;
  duetMode: DuetMode;
  cameraMode: DanceCameraMode;
  emotion?: DanceEmotion;
  storyAction?: DanceStoryAction;
  lyricCue?: string;
}

export interface DanceChoreographyPlan {
  songTitle: string;
  bpm: number;
  beatOffsetSec: number;
  primaryStyle: DanceStyle;
  songMoodBn: string;
  storyMood?: DanceEmotion;
  lyricsSummary?: string;
  hasRealAudio: boolean;
  durationSec: number;
  energyCurve: number[];
  sections: DanceSectionCue[];
}

export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export interface DancerSkeletonPose {
  // Pelvis anchor in character-height space (feet near y = 0, pelvis near y = 0.52, head near y = 0.94)
  pelvis: Vec3;
  chest: Vec3;
  neck: Vec3;
  head: Vec3;
  headTilt: number; // roll angle rad
  headNod: number; // pitch nod
  headGlideX: number; // classic Indian attami horizontal head slide
  shoulderL: Vec3;
  elbowL: Vec3;
  wristL: Vec3;
  shoulderR: Vec3;
  elbowR: Vec3;
  wristR: Vec3;
  hipL: Vec3;
  kneeL: Vec3;
  ankleL: Vec3;
  hipR: Vec3;
  kneeR: Vec3;
  ankleR: Vec3;
  facingYaw: number; // 0 = facing camera, +/-PI = turned
  torsoLeanX: number;
  torsoLeanZ: number;
  torsoTwist: number;
  footPitchL: number; // 0 = planted flat, >0 = heel raised / toe pointed
  footPitchR: number;
  footYawL?: number;
  footYawR?: number;
  handMudra: 'relaxed' | 'mudra' | 'fist_groove' | 'open_flare' | 'point';
  smileIntensity: number;
  skirtSpinEnergy: number;
}

export interface DanceMoveDef {
  id: string;
  style: DanceStyle;
  indexInStyle: number;
  name: string;
  footId: number;
  armId: number;
  beatsPerCycle: 1 | 2 | 4 | 8;
  energy: number;
  sharpness: number; // 0.15 smooth -> 0.92 snappy pop
  bounceAmp: number;
  hipSwingAmp: number;
  strideAmp: number;
  kickAmp: number;
  kneeBendBase: number;
  turnCount: number; // 0, 0.5, 1, -1 full turns per cycle
  armElevation: number;
  armSpread: number;
  elbowBend: number;
  wristFlourish: number;
  shoulderPump: number;
  torsoTwistAmp: number;
  headAccent: number;
  handMudra: DancerSkeletonPose['handMudra'];
  cameraBias: DanceCameraMode;
}

const INDIAN_FOOTWORKS = [
  'ভাংড়া হপ ও হিল-ট্যাপ',
  'কত্থক তৎকার পাদন্যাস',
  'বলিউড ঠুমকা কোমর',
  'গরবা ক্রস-স্টেপ হপ',
  'ভরতনাট্যম আরামণ্ডি',
  'রোমান্টিক ফিল্মি গ্লাইড',
  'বিরহ-বেদনা স্লো ডুয়েট',
  'লাভানি ডাবল স্কিপ',
  'কত্থক চক্কর স্পিন',
  'বলিউড হিরো স্ট্রাট',
  'সুফি সোলফুল সোয়ে',
  'দেশি ঢোল স্টম্প',
] as const;

const INDIAN_ARMS = [
  'নমস্তে অঞ্জলি ব্লুম',
  'ভাংড়া শোল্ডার পাম্প',
  'কত্থক পিকক আর্ক',
  'ঠুমকা হিপ-ওয়েভ',
  'গরবা সার্কুলার তালি',
  'হৃদয়-স্পর্শ বিরহ অভিনয়',
  'ভরতনাট্যম মুদ্রা ফ্রেম',
  'ফিল্মি ওপেন আর্মস',
] as const;

const HIPHOP_FOOTWORKS = [
  'টু-স্টেপ গ্রুভ',
  'রানিং ম্যান',
  'মিলি রক স্টেপ',
  'শাফেল কাট',
  'টপরক কিক',
  'মুনওয়াক স্লাইড',
  'ব্রুকলিন বাউন্স',
  'হিল-টো সি-ওয়াক',
  'ক্রাম্প স্টম্প',
  'কিক-বল চেঞ্জ',
  'গ্লাইড স্লাইড',
  'ব্যাক জার্ক',
] as const;

const HIPHOP_ARMS = [
  'চেস্ট পপ আইসো',
  'রোবট আর্ম ওয়েভ',
  'লকিং পয়েন্ট',
  'ড্যাব হুইপ',
  'শোল্ডার রোল বাউন্স',
  'ক্রস-আর্ম পাম্প',
  'ফ্রিজ ফ্রেম হিট',
  'স্টিয়ার গ্রুভ',
] as const;

const FREESTYLE_FOOTWORKS = [
  'আফ্রো স্টেপ',
  'সালসা ক্রস',
  'গ্লাইড টার্ন',
  'হপ কিক',
  'ওয়াইড সোয়ে',
  'পেন্ডুলাম স্টেপ',
  'চেজ স্টেপ',
  'লিপ ল্যান্ড',
  'হিল ডিগ',
  'সাইড স্কেট',
  'স্পাইরাল স্টেপ',
  'বাউন্স ওয়াক',
] as const;

const FREESTYLE_ARMS = [
  'বডি ওয়েভ',
  'উইন্ডমিল সুইপ',
  'ওভারহেড ক্ল্যাপ আর্ক',
  'পার্টনার রিচ',
  'গ্রুভ উইন্ডমিল',
  'ওপেন চেস্ট সোর',
  'ডায়াগোনাল স্ল্যাশ',
  'ফ্লুইড রিবন',
] as const;

const CLASSIC_FOOTWORKS = [
  'ওয়াল্টজ বক্স',
  'প্রমেনেড গ্লাইড',
  'স্লো পিভট',
  'ট্যাঙ্গো স্টেপ',
  'জ্যাজ স্কয়ার',
  'অ্যারাবস্ক ব্যালেন্স',
  'ব্যালাড সোয়ে',
  'চ্যাসে টার্ন',
  'ভেলভেট ওয়াক',
  'কার্টসি স্টেপ',
  'পা-দ্য-বুরে',
  'জেন্টল রক',
] as const;

const CLASSIC_ARMS = [
  'বলরুম ফ্রেম',
  'সোয়ান লিফট',
  'রোমান্টিক রিচ',
  'জেন্টল ডিপ',
  'গ্রেসফুল আর্ক',
  'চেস্ট হার্ট ওপেন',
  'ওভারহেড হ্যালো',
  'ডুয়েট মিরর এক্সটেন্ড',
] as const;

const CAMERA_ROTATION: DanceCameraMode[] = [
  'medium_groove',
  'wide_two_shot',
  'orbit_pan',
  'drop_zoom',
  'low_hero',
  'closeup_duo',
  'side_angle',
];

function buildStyleCatalog(
  style: DanceStyle,
  footNames: readonly string[],
  armNames: readonly string[]
): DanceMoveDef[] {
  const list: DanceMoveDef[] = [];
  let idx = 0;
  for (let f = 0; f < footNames.length; f++) {
    for (let a = 0; a < armNames.length; a++) {
      const seed = (f * 13 + a * 7 + (style === 'indian' ? 1 : style === 'hiphop' ? 3 : style === 'freestyle' ? 5 : 7)) % 97;
      const isHighEnergyFoot = f === 0 || f === 1 || f === 3 || f === 7 || f === 11;
      const isLyricalIndian = style === 'indian' && (f === 5 || f === 6 || f === 10);
      const beatsCyclePool: Array<1 | 2 | 4 | 8> =
        style === 'hiphop'
          ? [2, 2, 4, 4]
          : style === 'classic'
            ? [4, 4, 8, 8]
            : style === 'indian'
              ? isLyricalIndian
                ? [4, 4, 8, 4]
                : f === 8
                  ? [4, 4, 4, 8]
                  : [2, 2, 4, 4]
              : [2, 4, 4, 8];
      const beatsPerCycle = beatsCyclePool[(f + a) % beatsCyclePool.length];

      const turnPool =
        style === 'classic'
          ? [0, 0.5, 1, 0, -0.5, 1]
          : style === 'indian'
            ? f === 8
              ? [1, 1, -1, 1]
              : f === 3 || f === 5
                ? [0, 0.5, 0, -0.5]
                : [0, 0, 0, 0]
            : style === 'freestyle'
              ? [0, 1, 0, -1, 0.5, 0]
              : [0, 0, 0.5, 0, -0.5, 0];

      list.push({
        id: `${style}_${String(idx + 1).padStart(3, '0')}`,
        style,
        indexInStyle: idx,
        name: `${footNames[f]} · ${armNames[a]}`,
        footId: f,
        armId: a,
        beatsPerCycle,
        energy:
          style === 'hiphop'
            ? 0.62 + ((seed % 38) / 100)
            : style === 'classic'
              ? 0.32 + ((seed % 36) / 100)
              : style === 'indian'
                ? isLyricalIndian
                  ? 0.36 + ((seed % 26) / 100)
                  : 0.58 + ((seed % 38) / 100)
                : 0.50 + ((seed % 46) / 100),
        sharpness:
          style === 'hiphop'
            ? 0.72 + (a % 3) * 0.08
            : style === 'indian'
              ? isLyricalIndian
                ? 0.24 + (a % 3) * 0.05
                : f === 1 || f === 4 || f === 11
                  ? 0.66 + (a % 3) * 0.07
                  : 0.44 + (a % 3) * 0.08
              : style === 'freestyle'
                ? 0.42 + (f % 4) * 0.09
                : 0.18 + (a % 3) * 0.06,
        bounceAmp:
          style === 'hiphop'
            ? 0.056 + (f % 4) * 0.012
            : style === 'indian'
              ? isLyricalIndian
                ? 0.026 + (f % 3) * 0.006
                : f === 0 || f === 7 || f === 11
                  ? 0.060 + (a % 3) * 0.010
                  : 0.044 + (f % 4) * 0.009
              : style === 'freestyle'
                ? 0.046 + (f % 3) * 0.012
                : 0.026 + (f % 3) * 0.007,
        hipSwingAmp:
          style === 'indian'
            ? f === 2
              ? 0.104 + (a % 3) * 0.010
              : 0.076 + (a % 4) * 0.012
            : style === 'classic'
              ? 0.046 + (a % 3) * 0.009
              : style === 'freestyle'
                ? 0.062 + (f % 3) * 0.012
                : 0.056 + (f % 3) * 0.011,
        strideAmp: 0.082 + (f % 5) * 0.022,
        kickAmp: isHighEnergyFoot ? 0.104 + ((f + a) % 4) * 0.020 : 0.036 + (f % 3) * 0.014,
        kneeBendBase:
          style === 'hiphop'
            ? 0.064 + (f % 3) * 0.016
            : style === 'indian' && f === 4
              ? 0.092
              : style === 'indian' && f === 10
                ? 0.078
                : 0.038 + (f % 3) * 0.011,
        turnCount: style === 'indian' ? (f === 8 ? 1 : a === 2 && f === 1 ? 0.5 : turnPool[(f + a) % turnPool.length]) : a === 6 || f === 10 ? 1 : turnPool[(f + a) % turnPool.length],
        armElevation:
          style === 'indian'
            ? a === 1 || a === 2 || a === 4
              ? 0.92 + (a % 2) * 0.14
              : a === 3 || a === 5
                ? 0.34
                : 0.56 + (a % 3) * 0.12
            : a === 1 || a === 5 || a === 6
              ? 0.85 + (a % 2) * 0.18
              : a === 3
                ? 0.25
                : 0.45 + (a % 4) * 0.14,
        armSpread: 0.26 + (a % 4) * 0.07,
        elbowBend: 0.35 + ((f + a) % 5) * 0.11,
        wristFlourish:
          style === 'indian' || style === 'classic'
            ? 0.95 + (a % 3) * 0.22
            : 0.38 + (a % 3) * 0.15,
        shoulderPump:
          style === 'indian' && (a === 1 || f === 0 || f === 11)
            ? 0.064 + (a % 3) * 0.012
            : style === 'indian' || style === 'hiphop'
              ? 0.048 + (a % 3) * 0.014
              : 0.032 + (a % 3) * 0.010,
        torsoTwistAmp: 0.36 + ((f + a) % 5) * 0.11,
        headAccent: style === 'indian' ? 0.038 : style === 'hiphop' ? 0.038 : 0.024,
        handMudra:
          style === 'indian'
            ? a === 0 || a === 2 || a === 5 || a === 6
              ? 'mudra'
              : 'open_flare'
            : style === 'hiphop'
              ? a === 2 || a === 3
                ? 'point'
                : 'fist_groove'
              : style === 'classic'
                ? 'open_flare'
                : 'relaxed',
        cameraBias: CAMERA_ROTATION[(f + a * 2) % CAMERA_ROTATION.length],
      });
      idx++;
    }
  }
  return list;
}

export const MOVES_BY_STYLE: Record<DanceStyle, DanceMoveDef[]> = {
  indian: buildStyleCatalog('indian', INDIAN_FOOTWORKS, INDIAN_ARMS),
  hiphop: buildStyleCatalog('hiphop', HIPHOP_FOOTWORKS, HIPHOP_ARMS),
  freestyle: buildStyleCatalog('freestyle', FREESTYLE_FOOTWORKS, FREESTYLE_ARMS),
  classic: buildStyleCatalog('classic', CLASSIC_FOOTWORKS, CLASSIC_ARMS),
};

// 96 × 4 = 384 unique named dance moves across all 4 required styles
export const DANCE_MOVE_LIBRARY: DanceMoveDef[] = [
  ...MOVES_BY_STYLE.indian,
  ...MOVES_BY_STYLE.hiphop,
  ...MOVES_BY_STYLE.freestyle,
  ...MOVES_BY_STYLE.classic,
];

export const TOTAL_DANCE_MOVES = DANCE_MOVE_LIBRARY.length;

export function getDanceMove(style: DanceStyle, index: number): DanceMoveDef {
  const pool = MOVES_BY_STYLE[style] || MOVES_BY_STYLE.freestyle;
  const safeIdx = ((Math.round(index) % pool.length) + pool.length) % pool.length;
  return pool[safeIdx];
}

function shapeWave(phaseRad: number, sharpness: number): number {
  const s = Math.sin(phaseRad);
  if (sharpness <= 0.18) return s;
  // Mature Just Dance phrasing: smooth acceleration, crisp hit & held silhouette without pendulum wobble
  const k = 1.05 + sharpness * 1.45;
  return Math.tanh(s * k) / Math.tanh(k);
}

function justDanceAttackHold(phaseRad: number, sharpness: number): number {
  const k = 1.25 + sharpness * 1.65;
  return Math.tanh(Math.sin(phaseRad) * k) / Math.tanh(k);
}

function justDancePocketDrop(beatW: number, eng: number, isRhythmic: boolean): number {
  if (!isRhythmic) return 0;
  // Grounded athletic downbeat hip-pocket settle (avoid cartoonish every-beat spring bouncing)
  return Math.pow(0.5 + 0.5 * Math.cos(beatW), 2.15) * eng;
}

function lerpNum(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function lerpVec3(a: Vec3, b: Vec3, t: number): Vec3 {
  return {
    x: lerpNum(a.x, b.x, t),
    y: lerpNum(a.y, b.y, t),
    z: lerpNum(a.z, b.z, t),
  };
}

export function blendSkeletonPoses(
  a: DancerSkeletonPose,
  b: DancerSkeletonPose,
  rawT: number
): DancerSkeletonPose {
  const t = Math.max(0, Math.min(1, rawT));
  const ease = t * t * (3 - 2 * t);
  return {
    pelvis: lerpVec3(a.pelvis, b.pelvis, ease),
    chest: lerpVec3(a.chest, b.chest, ease),
    neck: lerpVec3(a.neck, b.neck, ease),
    head: lerpVec3(a.head, b.head, ease),
    headTilt: lerpNum(a.headTilt, b.headTilt, ease),
    headNod: lerpNum(a.headNod, b.headNod, ease),
    headGlideX: lerpNum(a.headGlideX, b.headGlideX, ease),
    shoulderL: lerpVec3(a.shoulderL, b.shoulderL, ease),
    elbowL: lerpVec3(a.elbowL, b.elbowL, ease),
    wristL: lerpVec3(a.wristL, b.wristL, ease),
    shoulderR: lerpVec3(a.shoulderR, b.shoulderR, ease),
    elbowR: lerpVec3(a.elbowR, b.elbowR, ease),
    wristR: lerpVec3(a.wristR, b.wristR, ease),
    hipL: lerpVec3(a.hipL, b.hipL, ease),
    kneeL: lerpVec3(a.kneeL, b.kneeL, ease),
    ankleL: lerpVec3(a.ankleL, b.ankleL, ease),
    hipR: lerpVec3(a.hipR, b.hipR, ease),
    kneeR: lerpVec3(a.kneeR, b.kneeR, ease),
    ankleR: lerpVec3(a.ankleR, b.ankleR, ease),
    facingYaw: lerpNum(a.facingYaw, b.facingYaw, ease),
    torsoLeanX: lerpNum(a.torsoLeanX, b.torsoLeanX, ease),
    torsoLeanZ: lerpNum(a.torsoLeanZ, b.torsoLeanZ, ease),
    torsoTwist: lerpNum(a.torsoTwist, b.torsoTwist, ease),
    footPitchL: lerpNum(a.footPitchL, b.footPitchL, ease),
    footPitchR: lerpNum(a.footPitchR, b.footPitchR, ease),
    footYawL: lerpNum(a.footYawL ?? a.facingYaw, b.footYawL ?? b.facingYaw, ease),
    footYawR: lerpNum(a.footYawR ?? a.facingYaw, b.footYawR ?? b.facingYaw, ease),
    handMudra: ease >= 0.5 ? b.handMudra : a.handMudra,
    smileIntensity: lerpNum(a.smileIntensity, b.smileIntensity, ease),
    skirtSpinEnergy: lerpNum(a.skirtSpinEnergy, b.skirtSpinEnergy, ease),
  };
}

/** Rotate local offset around Y axis (yaw) */
function rotateY(v: Vec3, yaw: number): Vec3 {
  const c = Math.cos(yaw);
  const s = Math.sin(yaw);
  return {
    x: v.x * c + v.z * s,
    y: v.y,
    z: -v.x * s + v.z * c,
  };
}

/** Exact Euler YXZ rotation matching Three.js Euler(pitchX, yawY, rollZ, 'YXZ') so torso-mounted sockets lock 100% */
function rotateYXZ(v: Vec3, pitchX: number, yawY: number, rollZ: number): Vec3 {
  const cz = Math.cos(rollZ);
  const sz = Math.sin(rollZ);
  const x1 = v.x * cz - v.y * sz;
  const y1 = v.x * sz + v.y * cz;
  const z1 = v.z;

  const cx = Math.cos(pitchX);
  const sx = Math.sin(pitchX);
  const y2 = y1 * cx - z1 * sx;
  const z2 = y1 * sx + z1 * cx;

  const cy = Math.cos(yawY);
  const sy = Math.sin(yawY);
  return {
    x: x1 * cy + z2 * sy,
    y: y2,
    z: -x1 * sy + z2 * cy,
  };
}

function addVec3(a: Vec3, b: Vec3): Vec3 {
  return { x: a.x + b.x, y: a.y + b.y, z: a.z + b.z };
}

function pushPointClearOfSphere(pt: Vec3, center: Vec3, minRadius: number, fallbackDir: Vec3): Vec3 {
  const dx = pt.x - center.x;
  const dy = pt.y - center.y;
  const dz = pt.z - center.z;
  const d = Math.hypot(dx, dy, dz);
  if (d >= minRadius) return pt;
  if (d > 0.001) {
    const s = minRadius / d;
    return { x: center.x + dx * s, y: center.y + dy * s, z: center.z + dz * s };
  }
  const fLen = Math.hypot(fallbackDir.x, fallbackDir.y, fallbackDir.z) || 1;
  return {
    x: center.x + (fallbackDir.x / fLen) * minRadius,
    y: center.y + (fallbackDir.y / fLen) * minRadius,
    z: center.z + (fallbackDir.z / fLen) * minRadius,
  };
}

function pushPointClearOfSegment(
  pt: Vec3,
  segA: Vec3,
  segB: Vec3,
  minRadius: number,
  fallbackDir: Vec3
): Vec3 {
  const abx = segB.x - segA.x;
  const aby = segB.y - segA.y;
  const abz = segB.z - segA.z;
  const abLenSq = abx * abx + aby * aby + abz * abz;
  const t =
    abLenSq > 0.0001
      ? Math.max(
          0,
          Math.min(1, ((pt.x - segA.x) * abx + (pt.y - segA.y) * aby + (pt.z - segA.z) * abz) / abLenSq)
        )
      : 0;
  const closest: Vec3 = {
    x: segA.x + abx * t,
    y: segA.y + aby * t,
    z: segA.z + abz * t,
  };
  return pushPointClearOfSphere(pt, closest, minRadius, fallbackDir);
}

function solveKneeIK(hip: Vec3, ankle: Vec3, facingYaw: number, sideSign: number): Vec3 {
  const dx = ankle.x - hip.x;
  const dy = ankle.y - hip.y;
  const dz = ankle.z - hip.z;
  const distRaw = Math.hypot(dx, dy, dz);
  // Match exact anatomical leg segments (legL1=0.24, legL2=0.23 -> 0.47m) in danceCharacters3D!
  const L1 = 0.24;
  const L2 = 0.23;
  const d = Math.max(0.14, Math.min(L1 + L2 - 0.004, distRaw));

  const ux = dx / (distRaw || 1);
  const uy = dy / (distRaw || 1);
  const uz = dz / (distRaw || 1);

  const projDist = (L1 * L1 - L2 * L2 + d * d) / (2 * d);
  const bendMag = Math.sqrt(Math.max(0, L1 * L1 - projDist * projDist));

  // Knees bend naturally forward along facingYaw + slight outward turnout
  const fwdX = Math.sin(facingYaw) + sideSign * 0.20 * Math.cos(facingYaw);
  const fwdZ = Math.cos(facingYaw) - sideSign * 0.20 * Math.sin(facingYaw);
  // Orthogonalize bend direction against hip->ankle unit vector
  const dot = fwdX * ux + fwdZ * uz;
  let bx = fwdX - dot * ux;
  let by = -dot * uy;
  let bz = fwdZ - dot * uz;
  const bLen = Math.hypot(bx, by, bz) || 1;
  bx /= bLen;
  by /= bLen;
  bz /= bLen;

  return {
    x: hip.x + ux * projDist + bx * bendMag,
    y: hip.y + uy * projDist + by * bendMag,
    z: hip.z + uz * projDist + bz * bendMag,
  };
}

function enforceSelfLegClearance(
  hipL: Vec3,
  ankleL: Vec3,
  hipR: Vec3,
  ankleR: Vec3,
  facingYaw: number
): { kneeL: Vec3; ankleL: Vec3; kneeR: Vec3; ankleR: Vec3 } {
  let aL = { ...ankleL };
  let aR = { ...ankleR };

  // Separate ankles so calves/sneakers/thighs NEVER slice through each other on cross-steps!
  const adx = aL.x - aR.x;
  const adz = aL.z - aR.z;
  const aDist = Math.hypot(adx, adz);
  const minAnkleDist = 0.118;
  if (aDist < minAnkleDist) {
    const push = (minAnkleDist - aDist) * 0.5;
    const fwdX = Math.sin(facingYaw);
    const fwdZ = Math.cos(facingYaw);
    const rightX = Math.cos(facingYaw);
    const rightZ = -Math.sin(facingYaw);
    const nx = aDist > 0.002 ? adx / aDist : -rightX * 0.65 + fwdX * 0.76;
    const nz = aDist > 0.002 ? adz / aDist : -rightZ * 0.65 + fwdZ * 0.76;
    aL = { x: aL.x + nx * push, y: aL.y, z: aL.z + nz * push };
    aR = { x: aR.x - nx * push, y: aR.y, z: aR.z - nz * push };
  }

  let kL = solveKneeIK(hipL, aL, facingYaw, -1);
  let kR = solveKneeIK(hipR, aR, facingYaw, 1);

  const kdx = kL.x - kR.x;
  const kdz = kL.z - kR.z;
  const kDist = Math.hypot(kdx, kdz);
  const minKneeDist = 0.118;
  if (kDist < minKneeDist) {
    const push = (minKneeDist - kDist) * 0.5;
    const rightX = Math.cos(facingYaw);
    const rightZ = -Math.sin(facingYaw);
    const nx = kDist > 0.002 ? kdx / kDist : -rightX;
    const nz = kDist > 0.002 ? kdz / kDist : -rightZ;
    kL = { x: kL.x + nx * push, y: kL.y, z: kL.z + nz * push };
    kR = { x: kR.x - nx * push, y: kR.y, z: kR.z - nz * push };
  }

  return { kneeL: kL, ankleL: aL, kneeR: kR, ankleR: aR };
}

function clampArmRig(
  shoulder: Vec3,
  rawElbow: Vec3,
  rawWrist: Vec3,
  headCenter?: Vec3,
  selfBody?: {
    pelvis: Vec3;
    chest: Vec3;
    hipL: Vec3;
    kneeL: Vec3;
    hipR: Vec3;
    kneeR: Vec3;
    facingYaw: number;
    sideSign: -1 | 1;
    isGirl: boolean;
  }
): { elbow: Vec3; wrist: Vec3 } {
  const L1 = 0.175;
  const L2 = 0.165;

  const outwardFallback: Vec3 = selfBody
    ? rotateY({ x: selfBody.sideSign * 0.78, y: 0.05, z: 0.62 }, selfBody.facingYaw)
    : { x: Math.sign(rawElbow.x - shoulder.x) || 1, y: 0.05, z: 0.65 };

  const pushPointClearSelf = (pt: Vec3, isWristOrTip: boolean): Vec3 => {
    let out = pt;
    if (headCenter) {
      out = pushPointClearOfSphere(out, headCenter, isWristOrTip ? 0.145 : 0.125, outwardFallback);
    }
    if (selfBody) {
      const torsoR = (selfBody.isGirl ? 0.124 : 0.138) + (isWristOrTip ? 0.018 : -0.006);
      // Spine/Torso/Waist capsule
      out = pushPointClearOfSegment(out, selfBody.pelvis, selfBody.chest, torsoR, outwardFallback);
      // Forward bust/ribcage shield so hands/forearms never slice into chest!
      const chestShield = addVec3(selfBody.chest, rotateY({ x: 0, y: -0.025, z: 0.028 }, selfBody.facingYaw));
      out = pushPointClearOfSphere(out, chestShield, torsoR + 0.006, outwardFallback);
      // Pelvis & Left/Right Thighs
      out = pushPointClearOfSphere(out, selfBody.pelvis, torsoR, outwardFallback);
      const thighR = isWristOrTip ? 0.098 : 0.082;
      out = pushPointClearOfSegment(out, selfBody.hipL, selfBody.kneeL, thighR, outwardFallback);
      out = pushPointClearOfSegment(out, selfBody.hipR, selfBody.kneeR, thighR, outwardFallback);
    }
    return out;
  };

  let safeE = pushPointClearSelf(rawElbow, false);
  const ex = safeE.x - shoulder.x;
  const ey = safeE.y - shoulder.y;
  const ez = safeE.z - shoulder.z;
  const eLen = Math.hypot(ex, ey, ez) || 1;
  const elbow: Vec3 = {
    x: shoulder.x + (ex / eLen) * L1,
    y: shoulder.y + (ey / eLen) * L1,
    z: shoulder.z + (ez / eLen) * L1,
  };

  let safeW = pushPointClearSelf(rawWrist, true);
  // Check fingertip +0.065m along forearm vector so fingers never pierce own torso/thighs!
  const fdx = safeW.x - elbow.x;
  const fdy = safeW.y - elbow.y;
  const fdz = safeW.z - elbow.z;
  const fdLen = Math.hypot(fdx, fdy, fdz) || 1;
  const rawTip: Vec3 = {
    x: safeW.x + (fdx / fdLen) * 0.065,
    y: safeW.y + (fdy / fdLen) * 0.065,
    z: safeW.z + (fdz / fdLen) * 0.065,
  };
  const safeTip = pushPointClearSelf(rawTip, true);
  safeW = {
    x: safeW.x + (safeTip.x - rawTip.x),
    y: safeW.y + (safeTip.y - rawTip.y),
    z: safeW.z + (safeTip.z - rawTip.z),
  };

  let wx = safeW.x - elbow.x;
  let wy = safeW.y - elbow.y;
  let wz = safeW.z - elbow.z;
  let wLen = Math.hypot(wx, wy, wz) || 1;
  let wrist: Vec3 = {
    x: elbow.x + (wx / wLen) * L2,
    y: elbow.y + (wy / wLen) * L2,
    z: elbow.z + (wz / wLen) * L2,
  };

  // Final hard pushout on forearm midpoint & wrist so L2 length normalization never pulls wrist inside own body!
  const midF: Vec3 = {
    x: (elbow.x + wrist.x) * 0.5,
    y: (elbow.y + wrist.y) * 0.5,
    z: (elbow.z + wrist.z) * 0.5,
  };
  const safeMidF = pushPointClearSelf(midF, false);
  wrist = {
    x: wrist.x + (safeMidF.x - midF.x),
    y: wrist.y + (safeMidF.y - midF.y),
    z: wrist.z + (safeMidF.z - midF.z),
  };
  wrist = pushPointClearSelf(wrist, true);

  return { elbow, wrist };
}

function enforceSelfPoseClearance(pose: DancerSkeletonPose, isGirl: boolean): DancerSkeletonPose {
  const selfBodyL = {
    pelvis: pose.pelvis,
    chest: pose.chest,
    hipL: pose.hipL,
    kneeL: pose.kneeL,
    hipR: pose.hipR,
    kneeR: pose.kneeR,
    facingYaw: pose.facingYaw,
    sideSign: -1 as const,
    isGirl,
  };
  const selfBodyR = { ...selfBodyL, sideSign: 1 as const };
  const cL = clampArmRig(pose.shoulderL, pose.elbowL, pose.wristL, pose.head, selfBodyL);
  const cR = clampArmRig(pose.shoulderR, pose.elbowR, pose.wristR, pose.head, selfBodyR);

  // Keep dancer's own left & right wrists from intersecting each other unless deliberately framing wide
  let wL = cL.wrist;
  let wR = cR.wrist;
  const dx = wL.x - wR.x;
  const dy = wL.y - wR.y;
  const dz = wL.z - wR.z;
  const d = Math.hypot(dx, dy, dz);
  const minSelfWrists = 0.092;
  if (d < minSelfWrists) {
    const push = (minSelfWrists - d) * 0.5;
    const rightVec = rotateY({ x: 1, y: 0, z: 0 }, pose.facingYaw);
    const nx = d > 0.002 ? dx / d : -rightVec.x;
    const ny = d > 0.002 ? dy / d : 0;
    const nz = d > 0.002 ? dz / d : -rightVec.z;
    wL = { x: wL.x + nx * push, y: wL.y + ny * push, z: wL.z + nz * push };
    wR = { x: wR.x - nx * push, y: wR.y - ny * push, z: wR.z - nz * push };
  }

  return {
    ...pose,
    elbowL: cL.elbow,
    wristL: wL,
    elbowR: cR.elbow,
    wristR: wR,
  };
}

/** Natural human contrapposto standing pose when music is paused or not playing */
export function evaluateIdlePose(role: 'boy' | 'girl', tSec: number): DancerSkeletonPose {
  const isGirl = role === 'girl';
  const breath = Math.sin(tSec * 1.85 + (isGirl ? 0.6 : 0)) * 0.006;
  const shift = Math.sin(tSec * 0.68 + (isGirl ? 1.9 : 0.2)) * (isGirl ? 0.018 : 0.012);
  const glance = Math.sin(tSec * 0.52) * (role === 'boy' ? 0.13 : -0.15);

  const shoulderW = role === 'boy' ? 0.114 : 0.078;
  const hipW = 0.056;
  const heelRaise = 0.034;

  // Feminine contrapposto S-curve vs confident masculine upright stance (natural straight standing legs)
  const pelvis: Vec3 = {
    x: (isGirl ? 0.012 : 0) + shift,
    y: (isGirl ? 0.506 : 0.504) + breath * 0.25,
    z: 0,
  };
  const chest: Vec3 = {
    x: pelvis.x * 0.35 + (isGirl ? -0.008 : 0),
    y: pelvis.y + 0.230 + breath,
    z: 0.012,
  };
  const neck: Vec3 = {
    x: chest.x + (isGirl ? -0.004 : 0),
    y: chest.y + 0.084 + breath * 0.4,
    z: 0.014,
  };
  const head: Vec3 = {
    x: neck.x,
    y: neck.y + 0.088 + breath * 0.3,
    z: 0.018,
  };

  const torsoLeanX = (chest.x - pelvis.x) * 0.8;
  const torsoLeanZ = 0.018;
  const torsoTwist = glance * 0.35;
  const chestYaw = glance + torsoTwist * 0.55;

  const shoulderL = addVec3(chest, rotateYXZ({ x: -shoulderW, y: 0.008, z: 0 }, torsoLeanZ, chestYaw, -torsoLeanX * 0.75));
  const shoulderR = addVec3(chest, rotateYXZ({ x: shoulderW, y: 0.008, z: 0 }, torsoLeanZ, chestYaw, -torsoLeanX * 0.75));

  const hipL = addVec3(pelvis, rotateY({ x: -hipW, y: isGirl ? -0.012 : -0.016, z: 0 }, glance * 0.25));
  const hipR = addVec3(pelvis, rotateY({ x: hipW, y: isGirl ? -0.020 : -0.016, z: 0 }, glance * 0.25));

  const rawAnkleL: Vec3 =
    isGirl
      ? { x: -hipW - 0.014, y: heelRaise, z: 0.024 }
      : { x: -hipW - 0.026, y: heelRaise, z: 0.010 };
  const rawAnkleR: Vec3 =
    isGirl
      ? { x: hipW + 0.018, y: heelRaise + 0.004, z: -0.014 }
      : { x: hipW + 0.026, y: heelRaise, z: 0.016 };

  const legs = enforceSelfLegClearance(hipL, rawAnkleL, hipR, rawAnkleR, glance * 0.4);

  const armL = clampArmRig(
    shoulderL,
    isGirl
      ? { x: shoulderL.x - 0.048, y: shoulderL.y - 0.14, z: 0.03 }
      : { x: shoulderL.x - 0.042, y: shoulderL.y - 0.145, z: 0.025 },
    isGirl
      ? { x: shoulderL.x - 0.022, y: shoulderL.y - 0.26 + breath, z: 0.085 }
      : { x: shoulderL.x - 0.028, y: shoulderL.y - 0.28 + breath, z: 0.068 },
    head,
    { pelvis, chest, hipL, kneeL: legs.kneeL, hipR, kneeR: legs.kneeR, facingYaw: glance, sideSign: -1, isGirl }
  );
  const armR = clampArmRig(
    shoulderR,
    isGirl
      ? { x: shoulderR.x + 0.048, y: shoulderR.y - 0.135, z: 0.02 }
      : { x: shoulderR.x + 0.042, y: shoulderR.y - 0.145, z: 0.025 },
    isGirl
      ? { x: shoulderR.x + 0.028, y: shoulderR.y - 0.275 + breath, z: 0.072 }
      : { x: shoulderR.x + 0.028, y: shoulderR.y - 0.28 + breath, z: 0.062 },
    head,
    { pelvis, chest, hipL, kneeL: legs.kneeL, hipR, kneeR: legs.kneeR, facingYaw: glance, sideSign: 1, isGirl }
  );

  return {
    pelvis,
    chest,
    neck,
    head,
    headTilt: (isGirl ? 0.05 : -0.02) + Math.sin(tSec * 0.65) * 0.035,
    headNod: Math.sin(tSec * 1.1) * 0.022,
    headGlideX: 0,
    shoulderL,
    elbowL: armL.elbow,
    wristL: armL.wrist,
    shoulderR,
    elbowR: armR.elbow,
    wristR: armR.wrist,
    hipL,
    kneeL: legs.kneeL,
    ankleL: legs.ankleL,
    hipR,
    kneeR: legs.kneeR,
    ankleR: legs.ankleR,
    facingYaw: glance,
    torsoLeanX,
    torsoLeanZ,
    torsoTwist,
    footPitchL: 0,
    footPitchR: isGirl ? 0.14 : 0,
    footYawL: 0.05,
    footYawR: -0.05,
    handMudra: 'relaxed',
    smileIntensity: 0.44,
    skirtSpinEnergy: 0,
  };
}

/** Evaluate full 3D articulated human pose with expressive torso waves, Indian/Hip-Hop groove & emotional acting */
export function evaluateDanceMovePose(
  move: DanceMoveDef,
  role: 'boy' | 'girl',
  beatFloat: number,
  liveEnergy: number,
  mirrorSign: 1 | -1 = 1,
  emotion: DanceEmotion = 'romantic'
): DancerSkeletonPose {
  const isGirl = role === 'girl';
  const isSad = emotion === 'sad';
  const isJoyful = emotion === 'joyful' || emotion === 'energetic';
  const cyc = (beatFloat / move.beatsPerCycle) * Math.PI * 2;
  const beatW = beatFloat * Math.PI * 2;
  const halfBeatW = beatFloat * Math.PI;
  const f = move.footId % 12;
  const isLyricalPhrase =
    isSad ||
    move.style === 'classic' ||
    (move.style === 'indian' && (f === 5 || f === 6 || f === 10));
  const isRhythmicGroove = !isLyricalPhrase && (move.style === 'hiphop' || move.style === 'freestyle' || isJoyful || f === 0 || f === 1 || f === 2 || f === 3 || f === 7 || f === 11);
  const eng = (0.72 + liveEnergy * 0.50) * (isSad ? 0.90 : 1.0);

  // Mature Just Dance timing: rhythmic beats drop cleanly into a grounded hip pocket, while lyrical/sad phrases glide smoothly
  const beatGroove =
    justDancePocketDrop(beatW, eng, isRhythmicGroove) * move.bounceAmp * (isGirl ? 0.72 : 0.90);
  const lyricalBreathDip = isLyricalPhrase ? (0.5 - 0.5 * Math.cos(cyc)) * 0.016 : 0;
  const weightShift = justDanceAttackHold(halfBeatW, isGirl ? move.sharpness * 0.62 : move.sharpness * 0.85) * mirrorSign;
  const doubleSway = justDanceAttackHold(cyc, isGirl ? move.sharpness * 0.60 : move.sharpness * 0.80) * mirrorSign;

  // Human dancer turns with clean head spotting (allowed on lyrical turns too!)
  let facingYaw = weightShift * (isGirl ? 0.18 : 0.14);
  let headSpotBias = 0;
  if (Math.abs(move.turnCount) > 0.1) {
    const cycUnit = ((beatFloat / move.beatsPerCycle) % 1 + 1) % 1;
    if (cycUnit > 0.22 && cycUnit < 0.82) {
      const spinU = (cycUnit - 0.22) / 0.60;
      const smoothSpin = spinU * spinU * (3 - 2 * spinU);
      const turnYaw = smoothSpin * move.turnCount * Math.PI * 2 * mirrorSign;
      facingYaw += turnYaw;
      headSpotBias = -Math.sin(spinU * Math.PI) * 0.20 * Math.sign(move.turnCount) * mirrorSign;
    }
  } else {
    facingYaw += doubleSway * move.torsoTwistAmp * 0.36;
  }

  const shoulderW = isGirl ? 0.078 : 0.114;
  const hipW = 0.056;
  const baseFloorAnkleY = 0.034;
  const stanceX = isGirl ? hipW + 0.018 : hipW + 0.026;

  // 12 Zero-Slip Grounded Footwork Patterns:
  // A planted support foot stays 100% LOCKED at its floor position while weight transfers onto straight standing leg;
  // any foot translating in (X, Z) is visibly LIFTED in the air (y > baseFloorAnkleY) like real human stepping!
  let footLX = -stanceX;
  let footRX = stanceX;
  let footLY = baseFloorAnkleY;
  let footRY = baseFloorAnkleY;
  let footLZ = 0;
  let footRZ = 0;
  let footPitchL = 0;
  let footPitchR = 0;

  let pelvisX = 0;
  let pelvisZ = (justDanceAttackHold(beatW - 0.2, 0.45) * 0.018 + Math.cos(cyc) * 0.010) * (isSad ? 0.85 : 1.0);
  // Straight natural standing leg height (legL1+legL2 = 0.47m -> hipY ~0.486m keeps support knee straight!)
  let pelvisY =
    (isGirl ? 0.506 : 0.503) - (isRhythmicGroove ? 0.010 : 0.004) - beatGroove * 0.38 - lyricalBreathDip * 0.55;

  const strideScale = (isGirl ? 0.86 : 1.0) * (isSad ? 0.90 : 1.0);
  const bar4Raw = ((beatFloat * 0.25) % 1 + 1) % 1;
  const bar4U = mirrorSign < 0 ? (bar4Raw + 0.5) % 1 : bar4Raw;
  const beat2Raw = ((beatFloat * 0.5) % 1 + 1) % 1;
  const beat2U = mirrorSign < 0 ? (beat2Raw + 0.5) % 1 : beat2Raw;

  const applyStepTouch4Beat = (sx: number, sz: number, liftH: number) => {
    if (bar4U < 0.25) {
      // Beat 1: Right foot LOCKED at +stanceX; Left foot LIFTS & steps out to (-stanceX - sx, sz)
      const u = bar4U * 4;
      const s = u * u * (3 - 2 * u);
      const air = Math.sin(u * Math.PI);
      footLX = -stanceX - s * sx;
      footLZ = s * sz;
      footLY = baseFloorAnkleY + air * liftH;
      footPitchL = air * 0.28;
      pelvisX = -s * sx * 0.78;
      pelvisY -= air * 0.010;
    } else if (bar4U < 0.50) {
      // Beat 2: Left foot LOCKED at (-stanceX - sx, sz); Right foot LIFTS & taps next to Left
      const u = (bar4U - 0.25) * 4;
      const s = u * u * (3 - 2 * u);
      const air = Math.sin(u * Math.PI);
      footLX = -stanceX - sx;
      footLZ = sz;
      const rxTarget = -sx + stanceX * 0.82;
      footRX = stanceX + s * (rxTarget - stanceX);
      footRZ = s * sz * 0.85;
      footRY = baseFloorAnkleY + air * liftH * 0.85;
      footPitchR = air * 0.34;
      pelvisX = -sx * 0.78 + s * (sx * 0.12);
    } else if (bar4U < 0.75) {
      // Beat 3: Left foot STILL LOCKED; Right foot LIFTS & steps home/right to (+stanceX, 0)
      const u = (bar4U - 0.50) * 4;
      const s = u * u * (3 - 2 * u);
      const air = Math.sin(u * Math.PI);
      footLX = -stanceX - sx;
      footLZ = sz;
      const rxStart = -sx + stanceX * 0.82;
      footRX = rxStart + s * (stanceX - rxStart);
      footRZ = sz * 0.85 * (1 - s);
      footRY = baseFloorAnkleY + air * liftH;
      footPitchR = air * 0.28;
      pelvisX = -sx * 0.66 + s * (sx * 0.66 + stanceX * 0.42);
      pelvisY -= air * 0.010;
    } else {
      // Beat 4: Right foot LOCKED at (+stanceX, 0); Left foot LIFTS & closes home to (-stanceX, 0)
      const u = (bar4U - 0.75) * 4;
      const s = u * u * (3 - 2 * u);
      const air = Math.sin(u * Math.PI);
      footLX = -stanceX - sx * (1 - s);
      footLZ = sz * (1 - s);
      footLY = baseFloorAnkleY + air * liftH * 0.85;
      footPitchL = air * 0.34;
      pelvisX = stanceX * 0.42 * (1 - s);
    }
  };

  const applyTapKick2Beat = (lx: number, lz: number, rx: number, rz: number, liftH: number, pitchAmt: number) => {
    if (beat2U < 0.5) {
      // Left foot LOCKED; Right foot lifts & executes step/tap/kick
      const u = beat2U * 2;
      const arc = Math.sin(u * Math.PI);
      footRX = stanceX + arc * rx;
      footRZ = arc * rz;
      footRY = baseFloorAnkleY + arc * liftH;
      footPitchR = arc * pitchAmt;
      pelvisX = -arc * 0.032;
    } else {
      // Right foot LOCKED; Left foot lifts & executes step/tap/kick
      const u = (beat2U - 0.5) * 2;
      const arc = Math.sin(u * Math.PI);
      footLX = -stanceX + arc * lx;
      footLZ = arc * lz;
      footLY = baseFloorAnkleY + arc * liftH;
      footPitchL = arc * pitchAmt;
      pelvisX = arc * 0.032;
    }
  };

  if (f === 0) {
    // 0: Bhangra Step & Heel-Tap on Locked Standing Leg
    applyTapKick2Beat(-move.strideAmp * 0.48 * strideScale, 0.075, move.strideAmp * 0.48 * strideScale, 0.075, 0.062, 0.45);
  } else if (f === 1) {
    // 1: Kathak Crisp Tatkaar Alternating Stamps (support foot stays planted while other lifts & stamps)
    const stampCycle = ((beatFloat * 1.0) % 1 + 1) % 1;
    if (stampCycle < 0.5) {
      const arc = Math.sin(stampCycle * 2 * Math.PI);
      footLY = baseFloorAnkleY + arc * 0.048;
      footPitchL = arc * 0.28;
      pelvisX = 0.018;
    } else {
      const arc = Math.sin((stampCycle - 0.5) * 2 * Math.PI);
      footRY = baseFloorAnkleY + arc * 0.048;
      footPitchR = arc * 0.28;
      pelvisX = -0.018;
    }
  } else if (f === 2) {
    // 2: Bollywood / Just Dance Thumka Hip Isolation (feet 100% LOCKED on floor, hips pop cleanly!)
    const thumka = justDanceAttackHold(beatW, 0.72) * (isGirl ? 1.0 : 0.76) * mirrorSign;
    pelvisX = thumka * move.hipSwingAmp * 0.72;
    pelvisZ += Math.sin(beatW * 2) * 0.012;
    footLX = -stanceX - 0.032;
    footRX = stanceX + 0.032;
    // Slight heel pop on the unweighted side without moving ankle X/Z!
    footPitchL = Math.max(0, thumka) * 0.22;
    footPitchR = Math.max(0, -thumka) * 0.22;
  } else if (f === 3) {
    // 3: Garba / Pop Cross-Step (support foot locked, stepping foot lifts cleanly in front)
    applyTapKick2Beat(hipW * 0.85, 0.11, -hipW * 0.85, 0.11, 0.056, 0.34);
  } else if (f === 4) {
    // 4: Bharatanatyam / Classical Aramandi Grounded Stance & Alternating Stamp
    const stampCycle = ((beatFloat * 0.5) % 1 + 1) % 1;
    pelvisY -= 0.038;
    footLX = -hipW - 0.064;
    footRX = hipW + 0.064;
    if (stampCycle < 0.5) {
      const arc = Math.sin(stampCycle * 2 * Math.PI);
      footLY = baseFloorAnkleY + arc * 0.044;
      footPitchL = arc * 0.28;
    } else {
      const arc = Math.sin((stampCycle - 0.5) * 2 * Math.PI);
      footRY = baseFloorAnkleY + arc * 0.044;
      footPitchR = arc * 0.28;
    }
  } else if (f === 5) {
    // 5: Just Dance 4-Beat Side Step-Touch (ZERO sliding — planted foot locks while stepping foot lifts!)
    applyStepTouch4Beat(0.115 * strideScale, 0.018, 0.050);
  } else if (f === 6) {
    // 6: Contemporary / Lyrical Side Step-Touch & Expressive Drag
    applyStepTouch4Beat(0.135 * strideScale, 0.028, 0.046);
  } else if (f === 7) {
    // 7: Lavani / Just Dance Back-Tap Step-Touch
    applyTapKick2Beat(-0.065 * strideScale, -0.085, 0.065 * strideScale, -0.085, 0.052, 0.44);
  } else if (f === 8) {
    // 8: Kathak / Contemporary Pivot Spin (tight alternating lifted pivot steps)
    applyTapKick2Beat(0.012, 0.025, -0.012, 0.025, 0.036, 0.24);
  } else if (f === 9) {
    // 9: Forward-Diagonal Step-Touch Strut (4-beat grounded groove)
    applyStepTouch4Beat(0.082 * strideScale, 0.092 * strideScale, 0.052);
  } else if (f === 10) {
    // 10: Sufi / Soulful Plié Dip & Rising Reach (feet firmly anchored on wide stance)
    const dip = Math.pow(0.5 - 0.5 * Math.cos(cyc), 1.35);
    pelvisY -= dip * 0.042;
    pelvisX = justDanceAttackHold(cyc, 0.4) * 0.045 * mirrorSign;
    footLX = -stanceX - 0.038;
    footRX = stanceX + 0.038;
  } else {
    // 11: Desi Dhol / Street Athletic Step-Kick
    applyTapKick2Beat(-move.strideAmp * 0.52 * strideScale, 0.105, move.strideAmp * 0.52 * strideScale, 0.105, 0.068, 0.48);
  }

  footLY = Math.max(baseFloorAnkleY, footLY);
  footRY = Math.max(baseFloorAnkleY, footRY);

  const pelvis: Vec3 = { x: pelvisX, y: pelvisY, z: pelvisZ };

  const hipTilt = (isGirl ? -0.022 : -0.011) * weightShift;
  const hipL = addVec3(pelvis, rotateY({ x: -hipW, y: -0.016 + hipTilt, z: 0 }, facingYaw));
  const hipR = addVec3(pelvis, rotateY({ x: hipW, y: -0.016 - hipTilt, z: 0 }, facingYaw));

  // Keep planted feet locked in stage coordinates (only rotate during explicit full turnCount spins!)
  const spinAnkleYaw = Math.abs(move.turnCount) > 0.1 ? facingYaw : 0;
  const rawAnkleL = rotateY({ x: footLX, y: footLY, z: footLZ }, spinAnkleYaw);
  const rawAnkleR = rotateY({ x: footRX, y: footRY, z: footRZ }, spinAnkleYaw);

  const legs = enforceSelfLegClearance(hipL, rawAnkleL, hipR, rawAnkleR, facingYaw);

  // Mature Just Dance Upper-Body Phrasing: Chest Isolation, Ribcage Sway, Contraction/Release & Shoulder Line
  const torsoTwist =
    justDanceAttackHold(halfBeatW, move.sharpness * 0.78) * move.torsoTwistAmp * mirrorSign * (isSad ? 0.88 : 1.0);
  const chestPopZ = isLyricalPhrase
    ? justDanceAttackHold(cyc - 0.35, 0.42) * 0.028 * eng
    : move.style === 'hiphop'
      ? Math.pow(Math.max(0, Math.sin(beatW)), 1.7) * 0.034 * eng
      : justDanceAttackHold(beatW - 0.45, 0.52) * 0.022 * eng;
  const ribSlideX =
    justDanceAttackHold(halfBeatW - 0.30, 0.50) * (isGirl ? -0.056 : -0.042) * mirrorSign +
    Math.sin(cyc) * 0.014;
  const shoulderGrooveTilt = isLyricalPhrase
    ? justDanceAttackHold(cyc - 0.25, 0.40) * move.shoulderPump * 0.85 * mirrorSign
    : justDanceAttackHold(beatW, 0.65) * move.shoulderPump * eng * (isGirl ? 1.15 : 1.38);
  const torsoLeanX = ribSlideX * 1.32 + shoulderGrooveTilt;
  const torsoLeanZ = isLyricalPhrase
    ? Math.sin(cyc - 0.35) * 0.058 + (isSad ? Math.max(0, Math.sin(cyc * 0.5)) * 0.042 : 0) + (isGirl ? -0.010 : 0.012)
    : (move.style === 'hiphop'
        ? 0.058 + beatGroove * 0.75 + chestPopZ * 1.25
        : Math.sin(cyc - 0.40) * 0.052 + beatGroove * 0.45) + (isGirl ? -0.010 : 0.016);

  const chestOffset = rotateY({ x: ribSlideX, y: 0.228 - Math.abs(torsoLeanZ) * 0.048, z: chestPopZ }, facingYaw);
  const chest: Vec3 = addVec3(pelvis, chestOffset);

  const chestYaw = facingYaw + torsoTwist * 0.58;
  const chestPitch = torsoLeanZ;
  const chestRoll = -torsoLeanX * 0.74;

  // Neck & Poised Mature Head (subtle natural follow-through, NO bobblehead or frozen downcast lock!)
  const neck: Vec3 = addVec3(chest, rotateYXZ({ x: 0, y: 0.084, z: 0.006 }, chestPitch, chestYaw, chestRoll));
  const headGlideX =
    move.style === 'indian' && !isSad ? justDanceAttackHold(beatW, 0.48) * (isGirl ? 0.015 : 0.009) * mirrorSign : 0;
  const headOffset = rotateY({ x: headGlideX, y: 0.088, z: 0.014 }, facingYaw + headSpotBias);
  const head = addVec3(neck, headOffset);

  // Shoulders computed strictly from chest's EXACT YXZ rotation -> 100% locked into torso sockets!
  const shoulderL = addVec3(chest, rotateYXZ({ x: -shoulderW, y: 0.008, z: 0 }, chestPitch, chestYaw, chestRoll));
  const shoulderR = addVec3(chest, rotateYXZ({ x: shoulderW, y: 0.008, z: 0 }, chestPitch, chestYaw, chestRoll));

  // Style-Specific & Emotion-Aware Just Dance Arm Choreography (8 Distinct Expressive Archetypes per Style)
  const a = move.armId % 8;
  const elbowLag = isGirl ? 0.26 : 0.08;
  const wristLag = isGirl ? 0.48 : 0.20;
  const elbowWaveA = justDanceAttackHold(beatW - elbowLag, move.sharpness * 0.85);
  const wristWaveA = justDanceAttackHold(beatW - wristLag, move.sharpness * 0.78);
  const elbowWaveB = justDanceAttackHold(halfBeatW - elbowLag, move.sharpness * 0.85) * mirrorSign;
  const wristWaveB = justDanceAttackHold(halfBeatW - wristLag, move.sharpness * 0.78) * mirrorSign;
  const cycWaveE = justDanceAttackHold(cyc - elbowLag, 0.45);
  const cycWaveW = justDanceAttackHold(cyc - wristLag, 0.42);
  const elev = move.armElevation * (isSad ? 0.96 : 1.0);
  const spread = move.armSpread * (isGirl ? 1.10 : 1.02);

  let localEL: Vec3 = { x: -0.14, y: -0.04, z: 0.08 };
  let localWL: Vec3 = { x: -0.22, y: 0.06, z: 0.14 };
  let localER: Vec3 = { x: 0.14, y: -0.04, z: 0.08 };
  let localWR: Vec3 = { x: 0.22, y: 0.06, z: 0.14 };

  if (isSad && move.style !== 'hiphop') {
    // 8 Truly Distinct Just Dance Contemporary / Lyrical / Indian Sad-Song Arm Phrases!
    if (a === 0) {
      // Slow diagonal skyward longing reach + opposite trailing line
      const lift = 0.5 + 0.5 * cycWaveW;
      if (mirrorSign > 0) {
        localEL = { x: -0.14, y: 0.03 + lift * 0.10, z: 0.09 };
        localWL = { x: -0.22, y: 0.12 + lift * 0.17, z: 0.14 };
        localER = { x: 0.15, y: -0.09, z: 0.06 };
        localWR = { x: 0.22, y: -0.17 + lift * 0.04, z: 0.11 };
      } else {
        localER = { x: 0.14, y: 0.03 + lift * 0.10, z: 0.09 };
        localWR = { x: 0.22, y: 0.12 + lift * 0.17, z: 0.14 };
        localEL = { x: -0.15, y: -0.09, z: 0.06 };
        localWL = { x: -0.22, y: -0.17 + lift * 0.04, z: 0.11 };
      }
    } else if (a === 1) {
      // Chest contraction to wide open emotional release
      const open = 0.5 + 0.5 * Math.sin(cyc - wristLag);
      localEL = { x: -0.12 - open * 0.08, y: -0.04 + open * 0.06, z: 0.11 - open * 0.05 };
      localWL = { x: -0.08 - open * 0.22, y: 0.01 + open * 0.10, z: 0.18 - open * 0.06 };
      localER = { x: 0.12 + open * 0.08, y: -0.04 + open * 0.06, z: 0.11 - open * 0.05 };
      localWR = { x: 0.08 + open * 0.22, y: 0.01 + open * 0.10, z: 0.18 - open * 0.06 };
    } else if (a === 2) {
      // Contemporary sweeping high halo arch + low side counter-line
      const arch = cycWaveE * 0.05;
      if (mirrorSign > 0) {
        localEL = { x: -0.13, y: 0.12 + arch, z: 0.07 };
        localWL = { x: -0.03, y: 0.25 + arch, z: 0.12 };
        localER = { x: 0.17, y: -0.04 + elbowWaveB * 0.05, z: 0.08 };
        localWR = { x: 0.29, y: -0.01 + wristWaveB * 0.07, z: 0.12 };
      } else {
        localER = { x: 0.13, y: 0.12 + arch, z: 0.07 };
        localWR = { x: 0.03, y: 0.25 + arch, z: 0.12 };
        localEL = { x: -0.17, y: -0.04 + elbowWaveB * 0.05, z: 0.08 };
        localWL = { x: -0.29, y: -0.01 + wristWaveB * 0.07, z: 0.12 };
      }
    } else if (a === 3) {
      // Asymmetric lyrical side-lunge extension & poised low wrist
      localEL = { x: -0.16 - Math.max(0, -cycWaveE) * 0.04, y: -0.08, z: 0.06 };
      localWL = { x: -0.20, y: -0.16 + Math.max(0, -cycWaveW) * 0.05, z: 0.13 };
      localER = { x: 0.16 + Math.max(0, cycWaveE) * 0.04, y: 0.04 + cycWaveE * 0.07, z: 0.12 };
      localWR = { x: 0.27, y: 0.14 + cycWaveW * 0.10, z: 0.16 };
    } else if (a === 4) {
      // Slow sweeping embrace pull from wide open toward center front
      const draw = 0.5 - 0.5 * Math.cos(cyc - wristLag);
      localEL = { x: -0.18 + draw * 0.06, y: 0.01 + draw * 0.03, z: 0.07 + draw * 0.07 };
      localWL = { x: -0.27 + draw * 0.18, y: 0.08 - draw * 0.04, z: 0.11 + draw * 0.10 };
      localER = { x: 0.18 - draw * 0.06, y: 0.01 + draw * 0.03, z: 0.07 + draw * 0.07 };
      localWR = { x: 0.27 - draw * 0.18, y: 0.08 - draw * 0.04, z: 0.11 + draw * 0.10 };
    } else if (a === 5) {
      // Expressive heart-touch & forward contemporary plea
      const pulse = Math.sin(cyc) * 0.035;
      if (mirrorSign > 0) {
        localEL = { x: -0.11, y: -0.06, z: 0.13 };
        localWL = { x: 0.02, y: -0.01, z: 0.20 };
        localER = { x: 0.14, y: 0.02 + pulse, z: 0.14 };
        localWR = { x: 0.19, y: 0.09 + pulse * 1.3, z: 0.24 };
      } else {
        localER = { x: 0.11, y: -0.06, z: 0.13 };
        localWR = { x: -0.02, y: -0.01, z: 0.20 };
        localEL = { x: -0.14, y: 0.02 + pulse, z: 0.14 };
        localWL = { x: -0.19, y: 0.09 + pulse * 1.3, z: 0.24 };
      }
    } else if (a === 6) {
      // Graceful opposing diagonal windmill reach (high diagonal vs low extended)
      const swing = cycWaveW;
      localEL = { x: -0.16, y: 0.04 + swing * 0.10, z: 0.08 };
      localWL = { x: -0.26, y: 0.10 + swing * 0.15, z: 0.13 };
      localER = { x: 0.16, y: 0.04 - swing * 0.10, z: 0.08 };
      localWR = { x: 0.26, y: 0.10 - swing * 0.15, z: 0.13 };
    } else {
      // Wide dramatic ballad wings rising & settling with music swell
      const swell = 0.5 + 0.5 * Math.sin(cyc - wristLag);
      localEL = { x: -0.17 - swell * 0.03, y: -0.01 + swell * 0.08, z: 0.06 };
      localWL = { x: -0.30 - swell * 0.04, y: 0.02 + swell * 0.15, z: 0.10 };
      localER = { x: 0.17 + swell * 0.03, y: -0.01 + swell * 0.08, z: 0.06 };
      localWR = { x: 0.30 + swell * 0.04, y: 0.02 + swell * 0.15, z: 0.10 };
    }
  } else if (move.style === 'indian') {
    if (a === 0) {
      // Indian 0: Namaste -> Anjali Lotus Blossom Overhead/Outward
      const openE = 0.5 + 0.5 * cycWaveE;
      const openW = 0.5 + 0.5 * cycWaveW;
      localEL = { x: -0.10 - openE * 0.09, y: -0.03 + openE * 0.09, z: 0.12 };
      localWL = { x: -0.06 - openW * 0.14, y: 0.04 + openW * 0.16, z: 0.19 };
      localER = { x: 0.10 + openE * 0.09, y: -0.03 + openE * 0.09, z: 0.12 };
      localWR = { x: 0.06 + openW * 0.14, y: 0.04 + openW * 0.16, z: 0.19 };
    } else if (a === 1) {
      // Indian 1: Bhangra Twin Raised Shoulders & Poised Turns
      const pump = Math.abs(justDanceAttackHold(beatW - elbowLag, 0.72));
      const twistW = Math.sin(beatW - wristLag) * 0.035;
      localEL = { x: -0.15, y: 0.06 + pump * 0.055, z: 0.06 };
      localWL = { x: -0.19 + twistW, y: 0.21 + pump * 0.065, z: 0.10 };
      localER = { x: 0.15, y: 0.06 + pump * 0.055, z: 0.06 };
      localWR = { x: 0.19 - twistW, y: 0.21 + pump * 0.065, z: 0.10 };
    } else if (a === 2) {
      // Indian 2: Kathak Peacock Overhead Frame + Classical Diagonal Extension
      const fl = cycWaveW * 0.045;
      if (mirrorSign > 0) {
        localEL = { x: -0.13, y: 0.12, z: 0.07 };
        localWL = { x: -0.02 + fl, y: 0.24, z: 0.12 };
        localER = { x: 0.16, y: -0.01 + elbowWaveA * 0.05, z: 0.09 };
        localWR = { x: 0.28, y: 0.06 + wristWaveA * 0.06, z: 0.14 };
      } else {
        localER = { x: 0.13, y: 0.12, z: 0.07 };
        localWR = { x: 0.02 - fl, y: 0.24, z: 0.12 };
        localEL = { x: -0.16, y: -0.01 + elbowWaveA * 0.05, z: 0.09 };
        localWL = { x: -0.28, y: 0.06 + wristWaveA * 0.06, z: 0.14 };
      }
    } else if (a === 3) {
      // Indian 3: Bollywood Thumka Hand-near-Hip + Flowing Extended Line
      if (mirrorSign > 0) {
        localEL = { x: -0.15, y: -0.09, z: 0.05 };
        localWL = { x: -0.13, y: -0.17, z: 0.11 };
        localER = { x: 0.14, y: 0.04 + elbowWaveA * 0.065, z: 0.12 };
        localWR = { x: 0.23, y: 0.15 + wristWaveA * 0.085, z: 0.17 };
      } else {
        localER = { x: 0.15, y: -0.09, z: 0.05 };
        localWR = { x: 0.13, y: -0.17, z: 0.11 };
        localEL = { x: -0.14, y: 0.04 + elbowWaveA * 0.065, z: 0.12 };
        localWL = { x: -0.23, y: 0.15 + wristWaveA * 0.085, z: 0.17 };
      }
    } else if (a === 4) {
      // Indian 4: Garba Circular Sweeps & Twin Claps
      const sweep = cyc - elbowLag;
      const clap = Math.pow(Math.max(0, Math.sin(beatW - wristLag)), 2);
      localEL = { x: -0.14 - (1 - clap) * 0.06, y: 0.02 + Math.sin(sweep) * 0.05, z: 0.12 };
      localWL = { x: -0.07 - (1 - clap) * 0.14, y: 0.13 + clap * 0.05, z: 0.20 };
      localER = { x: 0.14 + (1 - clap) * 0.06, y: 0.02 + Math.sin(sweep) * 0.05, z: 0.12 };
      localWR = { x: 0.07 + (1 - clap) * 0.14, y: 0.13 + clap * 0.05, z: 0.20 };
    } else if (a === 5) {
      // Indian 5: Heart-Touch & Yearning Filmi Expression
      const pulse = Math.sin(cyc) * 0.036;
      if (mirrorSign > 0) {
        localEL = { x: -0.11, y: -0.06, z: 0.13 };
        localWL = { x: 0.02, y: -0.02, z: 0.20 };
        localER = { x: 0.13, y: 0.01 + pulse, z: 0.15 };
        localWR = { x: 0.17, y: 0.08 + pulse * 1.4, z: 0.25 };
      } else {
        localER = { x: 0.11, y: -0.06, z: 0.13 };
        localWR = { x: -0.02, y: -0.02, z: 0.20 };
        localEL = { x: -0.13, y: 0.01 + pulse, z: 0.15 };
        localWL = { x: -0.17, y: 0.08 + pulse * 1.4, z: 0.25 };
      }
    } else if (a === 6) {
      // Indian 6: Bharatanatyam Asymmetrical Temple Mudra Geometry
      const alt = justDanceAttackHold(halfBeatW - elbowLag, 0.62) * mirrorSign;
      localEL = { x: -0.17, y: 0.03 + alt * 0.06, z: 0.08 };
      localWL = { x: -0.25, y: 0.12 - alt * 0.07, z: 0.14 };
      localER = { x: 0.17, y: 0.03 - alt * 0.06, z: 0.08 };
      localWR = { x: 0.25, y: 0.12 + alt * 0.07, z: 0.14 };
    } else {
      // Indian 7: Filmi Hero/Heroine Wide Open Romantic Spread
      const swell = 0.5 + 0.5 * cycWaveW;
      localEL = { x: -0.17 - swell * 0.04, y: 0.01 + swell * 0.04, z: 0.07 };
      localWL = { x: -0.29 - swell * 0.05, y: 0.06 + swell * 0.09, z: 0.12 };
      localER = { x: 0.17 + swell * 0.04, y: 0.01 + swell * 0.04, z: 0.07 };
      localWR = { x: 0.29 + swell * 0.05, y: 0.06 + swell * 0.09, z: 0.12 };
    }
  } else if (a === 0) {
    if (move.style === 'classic') {
      const side = role === 'boy' ? 1 : -1;
      localEL = { x: -0.15, y: 0.02 + elbowWaveB * 0.04, z: 0.10 };
      localWL = { x: -0.16 + side * 0.04, y: 0.11 + wristWaveA * 0.04, z: 0.17 };
      localER = { x: 0.15, y: 0.03 - elbowWaveB * 0.04, z: 0.10 };
      localWR = { x: 0.16 + side * 0.04, y: 0.12 - wristWaveA * 0.04, z: 0.17 };
    } else {
      localEL = { x: -0.13, y: -0.04 + elbowWaveA * 0.045, z: 0.10 };
      localWL = { x: -0.09, y: 0.02 - wristWaveA * 0.05, z: 0.19 };
      localER = { x: 0.13, y: -0.04 + elbowWaveA * 0.045, z: 0.10 };
      localWR = { x: 0.09, y: 0.02 - wristWaveA * 0.05, z: 0.19 };
    }
  } else if (a === 1) {
    const altE = justDanceAttackHold(halfBeatW - elbowLag, 0.58) * mirrorSign;
    const altW = justDanceAttackHold(halfBeatW - wristLag, 0.55) * mirrorSign;
    localEL = { x: -0.12 - spread * 0.15, y: 0.04 + altE * 0.07, z: 0.08 };
    localWL = { x: -0.11 - spread * 0.18, y: 0.15 * elev + altW * 0.09, z: 0.13 };
    localER = { x: 0.12 + spread * 0.15, y: 0.04 - altE * 0.07, z: 0.08 };
    localWR = { x: 0.11 + spread * 0.18, y: 0.15 * elev - altW * 0.09, z: 0.13 };
  } else if (a === 2) {
    const pumpE = Math.abs(justDanceAttackHold(beatW - elbowLag, 0.66));
    const pumpW = Math.abs(justDanceAttackHold(beatW - wristLag, 0.62));
    localEL = { x: -0.15, y: 0.02 + pumpE * 0.05, z: 0.07 };
    localWL = { x: -0.18, y: 0.14 + pumpW * 0.075, z: 0.10 };
    localER = { x: 0.15, y: 0.02 + pumpE * 0.05, z: 0.07 };
    localWR = { x: 0.18, y: 0.14 + pumpW * 0.075, z: 0.10 };
  } else if (a === 3) {
    if (mirrorSign > 0) {
      localEL = { x: -0.13, y: -0.09, z: 0.07 };
      localWL = { x: -0.09, y: -0.15, z: 0.14 };
      localER = { x: 0.14, y: 0.02 + elbowWaveA * 0.065, z: 0.11 };
      localWR = { x: 0.23, y: 0.12 + wristWaveA * 0.085, z: 0.17 };
    } else {
      localER = { x: 0.13, y: -0.09, z: 0.07 };
      localWR = { x: 0.09, y: -0.15, z: 0.14 };
      localEL = { x: -0.14, y: 0.02 + elbowWaveA * 0.065, z: 0.11 };
      localWL = { x: -0.23, y: 0.12 + wristWaveA * 0.085, z: 0.17 };
    }
  } else if (a === 4) {
    const phE = (cyc - elbowLag) * mirrorSign;
    const phW = (cyc - wristLag) * mirrorSign;
    localEL = { x: -0.14, y: -0.01 + Math.sin(phE) * 0.08, z: 0.10 + Math.cos(phE) * 0.04 };
    localWL = { x: -0.22, y: 0.04 + Math.sin(phW - 0.4) * 0.12, z: 0.14 + Math.cos(phW - 0.4) * 0.06 };
    localER = { x: 0.14, y: -0.01 + Math.sin(phE + Math.PI) * 0.08, z: 0.10 + Math.cos(phE + Math.PI) * 0.04 };
    localWR = { x: 0.22, y: 0.04 + Math.sin(phW + Math.PI - 0.4) * 0.12, z: 0.14 + Math.cos(phW + Math.PI - 0.4) * 0.06 };
  } else if (a === 5) {
    const clap = Math.pow(0.5 + 0.5 * Math.sin(beatW - wristLag), 2);
    localEL = { x: -0.12 - (1 - clap) * 0.05, y: 0.01, z: 0.12 };
    localWL = { x: -0.06 - (1 - clap) * 0.12, y: 0.11 + clap * 0.05, z: 0.19 };
    localER = { x: 0.12 + (1 - clap) * 0.05, y: 0.01, z: 0.12 };
    localWR = { x: 0.06 + (1 - clap) * 0.12, y: 0.11 + clap * 0.05, z: 0.19 };
  } else if (a === 6) {
    localEL = { x: -0.15 - spread * 0.12, y: 0.02 + elbowWaveB * 0.07, z: 0.07 };
    localWL = { x: -0.25 - spread * 0.12, y: 0.07 + wristWaveB * 0.10, z: 0.11 };
    localER = { x: 0.15 + spread * 0.12, y: 0.02 - elbowWaveB * 0.07, z: 0.07 };
    localWR = { x: 0.25 + spread * 0.12, y: 0.07 - wristWaveB * 0.10, z: 0.11 };
  } else {
    const steerE = justDanceAttackHold(halfBeatW - elbowLag, 0.56) * mirrorSign;
    const steerW = justDanceAttackHold(halfBeatW - wristLag, 0.52) * mirrorSign;
    localEL = { x: -0.12 + steerE * 0.04, y: 0.01 + steerE * 0.04, z: 0.12 };
    localWL = { x: -0.09 + steerW * 0.07, y: 0.08 + steerW * 0.07, z: 0.20 };
    localER = { x: 0.12 + steerE * 0.04, y: 0.01 - steerE * 0.04, z: 0.12 };
    localWR = { x: 0.09 + steerW * 0.07, y: 0.08 - steerW * 0.07, z: 0.20 };
  }

  // Subtle single-beat forearm poise (no double-speed cartoon wrist flapping!)
  const wristFlourishY = Math.sin(beatW - wristLag) * 0.005 * move.wristFlourish;
  localWL.y += wristFlourishY;
  localWR.y -= wristFlourishY;

  const rawElbowL = addVec3(shoulderL, rotateY(localEL, chestYaw));
  const rawWristL = addVec3(shoulderL, rotateY(localWL, chestYaw));
  const rawElbowR = addVec3(shoulderR, rotateY(localER, chestYaw));
  const rawWristR = addVec3(shoulderR, rotateY(localWR, chestYaw));

  const clampedL = clampArmRig(shoulderL, rawElbowL, rawWristL, head, {
    pelvis,
    chest,
    hipL,
    kneeL: legs.kneeL,
    hipR,
    kneeR: legs.kneeR,
    facingYaw,
    sideSign: -1,
    isGirl,
  });
  const clampedR = clampArmRig(shoulderR, rawElbowR, rawWristR, head, {
    pelvis,
    chest,
    hipL,
    kneeL: legs.kneeL,
    hipR,
    kneeR: legs.kneeR,
    facingYaw,
    sideSign: 1,
    isGirl,
  });

  const basePose: DancerSkeletonPose = {
    pelvis,
    chest,
    neck,
    head,
    headTilt:
      justDanceAttackHold(halfBeatW - 0.22, 0.45) * (isGirl ? 0.072 : 0.046) * mirrorSign,
    headNod:
      justDanceAttackHold(beatW - 0.35, 0.38) * move.headAccent * (isLyricalPhrase ? 0.44 : 0.62) +
      (isSad ? 0.024 * Math.sin(cyc * 0.5) : 0),
    headGlideX,
    shoulderL,
    elbowL: clampedL.elbow,
    wristL: clampedL.wrist,
    shoulderR,
    elbowR: clampedR.elbow,
    wristR: clampedR.wrist,
    hipL,
    kneeL: legs.kneeL,
    ankleL: legs.ankleL,
    hipR,
    kneeR: legs.kneeR,
    ankleR: legs.ankleR,
    facingYaw: facingYaw + headSpotBias * 0.35,
    torsoLeanX,
    torsoLeanZ,
    torsoTwist,
    footPitchL,
    footPitchR,
    footYawL: Math.abs(move.turnCount) > 0.1 ? facingYaw : 0.05,
    footYawR: Math.abs(move.turnCount) > 0.1 ? facingYaw : -0.05,
    handMudra: isSad ? (a % 2 === 0 ? 'open_flare' : 'mudra') : move.handMudra,
    smileIntensity: isSad ? 0.14 : emotion === 'romantic' ? 0.94 : isJoyful ? 0.88 : 0.75,
    skirtSpinEnergy: Math.abs(move.turnCount) > 0.2 ? 0.95 : 0.36 + Math.abs(weightShift) * 0.45,
  };

  return enforceSelfPoseClearance(basePose, isGirl);
}

function rotatePoseAroundY(pose: DancerSkeletonPose, yawBias: number): DancerSkeletonPose {
  if (Math.abs(yawBias) < 0.001) return pose;
  const pivot = pose.pelvis;
  const rotPt = (p: Vec3): Vec3 => {
    const rel = { x: p.x - pivot.x, y: p.y - pivot.y, z: p.z - pivot.z };
    return addVec3(pivot, rotateY(rel, yawBias));
  };
  return {
    ...pose,
    chest: rotPt(pose.chest),
    neck: rotPt(pose.neck),
    head: rotPt(pose.head),
    shoulderL: rotPt(pose.shoulderL),
    elbowL: rotPt(pose.elbowL),
    wristL: rotPt(pose.wristL),
    shoulderR: rotPt(pose.shoulderR),
    elbowR: rotPt(pose.elbowR),
    wristR: rotPt(pose.wristR),
    hipL: rotPt(pose.hipL),
    kneeL: rotPt(pose.kneeL),
    ankleL: rotPt(pose.ankleL),
    hipR: rotPt(pose.hipR),
    kneeR: rotPt(pose.kneeR),
    ankleR: rotPt(pose.ankleR),
    facingYaw: pose.facingYaw + yawBias,
    footYawL: (pose.footYawL ?? pose.facingYaw) + yawBias,
    footYawR: (pose.footYawR ?? pose.facingYaw) + yawBias,
  };
}

/** Turn ONLY upper body & glance toward partner without rotating planted shoes on the floor */
function rotateUpperBodyAroundY(pose: DancerSkeletonPose, yawBias: number): DancerSkeletonPose {
  if (Math.abs(yawBias) < 0.001) return pose;
  const pivot = pose.pelvis;
  const rotPt = (p: Vec3): Vec3 => {
    const rel = { x: p.x - pivot.x, y: p.y - pivot.y, z: p.z - pivot.z };
    return addVec3(pivot, rotateY(rel, yawBias));
  };
  return {
    ...pose,
    chest: rotPt(pose.chest),
    neck: rotPt(pose.neck),
    head: rotPt(pose.head),
    shoulderL: rotPt(pose.shoulderL),
    elbowL: rotPt(pose.elbowL),
    wristL: rotPt(pose.wristL),
    shoulderR: rotPt(pose.shoulderR),
    elbowR: rotPt(pose.elbowR),
    wristR: rotPt(pose.wristR),
    facingYaw: pose.facingYaw + yawBias,
  };
}

function solveArmIKTarget(
  shoulder: Vec3,
  targetWrist: Vec3,
  head: Vec3,
  poleSideX: number,
  blend: number,
  curElbow: Vec3,
  curWrist: Vec3
): { elbow: Vec3; wrist: Vec3 } {
  const L1 = 0.175;
  const L2 = 0.165;
  const blendedW: Vec3 = {
    x: curWrist.x + (targetWrist.x - curWrist.x) * blend,
    y: curWrist.y + (targetWrist.y - curWrist.y) * blend,
    z: curWrist.z + (targetWrist.z - curWrist.z) * blend,
  };

  const dx = blendedW.x - shoulder.x;
  const dy = blendedW.y - shoulder.y;
  const dz = blendedW.z - shoulder.z;
  const rawDist = Math.hypot(dx, dy, dz) || 1;
  const dist = Math.min(L1 + L2 - 0.018, Math.max(0.11, rawDist));
  const ux = dx / rawDist;
  const uy = dy / rawDist;
  const uz = dz / rawDist;

  const reachableW: Vec3 = {
    x: shoulder.x + ux * dist,
    y: shoulder.y + uy * dist,
    z: shoulder.z + uz * dist,
  };

  const cosAngle = Math.max(-0.9, Math.min(0.9, (L1 * L1 + dist * dist - L2 * L2) / (2 * L1 * dist)));
  const h = L1 * Math.sqrt(Math.max(0, 1 - cosAngle * cosAngle));
  const midAlong = L1 * cosAngle;

  const bendDir: Vec3 = { x: poleSideX * 0.48, y: -0.74, z: -0.14 };
  const dot = bendDir.x * ux + bendDir.y * uy + bendDir.z * uz;
  let px = bendDir.x - ux * dot;
  let py = bendDir.y - uy * dot;
  let pz = bendDir.z - uz * dot;
  const plen = Math.hypot(px, py, pz) || 1;
  px /= plen;
  py /= plen;
  pz /= plen;

  const targetElbow: Vec3 = {
    x: shoulder.x + ux * midAlong + px * h,
    y: shoulder.y + uy * midAlong + py * h,
    z: shoulder.z + uz * midAlong + pz * h,
  };

  const smoothE: Vec3 = {
    x: curElbow.x + (targetElbow.x - curElbow.x) * blend,
    y: curElbow.y + (targetElbow.y - curElbow.y) * blend,
    z: curElbow.z + (targetElbow.z - curElbow.z) * blend,
  };

  return clampArmRig(shoulder, smoothE, reachableW, head);
}

/**
 * Interactive 3D Lover & Duet Choreography (Romantic & Sad Expressive Acting + Indian Classic / Hip-Hop holds)
 * plus multi-pass Self-Body AND Partner-Body Collision Clearance!
 */
export function applyCoupleChoreographyAndClearance(params: {
  boyPose: DancerSkeletonPose;
  girlPose: DancerSkeletonPose;
  boyOffset: Vec3;
  girlOffset: Vec3;
  boyYawBias: number;
  girlYawBias: number;
  duetMode: DuetMode;
  style: DanceStyle;
  emotion?: DanceEmotion;
  storyAction?: DanceStoryAction;
  isPlaying: boolean;
  beatFloat: number;
  tSec: number;
}): {
  boyPose: DancerSkeletonPose;
  girlPose: DancerSkeletonPose;
  boyOffset: Vec3;
  girlOffset: Vec3;
} {
  const { duetMode, style, isPlaying, beatFloat, tSec, emotion = 'romantic', storyAction } = params;

  const toWorld = (p: Vec3, o: Vec3): Vec3 => ({ x: p.x + o.x, y: p.y + o.y, z: p.z + o.z });
  const toLocal = (w: Vec3, o: Vec3): Vec3 => ({ x: w.x - o.x, y: w.y - o.y, z: w.z - o.z });

  const bOff: Vec3 = { ...params.boyOffset };
  const gOff: Vec3 = { ...params.girlOffset };

  let boy = rotatePoseAroundY(params.boyPose, params.boyYawBias);
  let girl = rotatePoseAroundY(params.girlPose, params.girlYawBias);

  // Enforce separation on ACTUAL world-space pelvis + chest centers
  const bPelvisW0 = toWorld(boy.pelvis, bOff);
  const gPelvisW0 = toWorld(girl.pelvis, gOff);
  const dxP = bPelvisW0.x - gPelvisW0.x;
  const dzP = bPelvisW0.z - gPelvisW0.z;
  const bodyDist = Math.hypot(dxP, dzP);
  const minBodyDist = duetMode === 'sync' || style === 'classic' ? 0.56 : 0.59;
  if (bodyDist < minBodyDist) {
    const push = (minBodyDist - bodyDist) * 0.5;
    const nx = bodyDist > 0.001 ? dxP / bodyDist : 1;
    const nz = bodyDist > 0.001 ? dzP / bodyDist : 0;
    bOff.x += nx * push;
    bOff.z += nz * push;
    gOff.x -= nx * push;
    gOff.z -= nz * push;
  }

  // Ensure boy & girl feet never step onto or inside each other
  for (const bA of [boy.ankleL, boy.ankleR]) {
    for (const gA of [girl.ankleL, girl.ankleR]) {
      const bAW = toWorld(bA, bOff);
      const gAW = toWorld(gA, gOff);
      const fdx = bAW.x - gAW.x;
      const fdz = bAW.z - gAW.z;
      const fDist = Math.hypot(fdx, fdz);
      if (fDist < 0.21) {
        const push = (0.21 - fDist) * 0.5;
        const nx = fDist > 0.001 ? fdx / fDist : 1;
        const nz = fDist > 0.001 ? fdz / fDist : 0;
        bOff.x += nx * push;
        bOff.z += nz * push;
        gOff.x -= nx * push;
        gOff.z -= nz * push;
      }
    }
  }

  if (!isPlaying) {
    boy = enforceSelfPoseClearance(rotatePoseAroundY(boy, -0.14), false);
    girl = enforceSelfPoseClearance(rotatePoseAroundY(girl, 0.14), true);
    return { boyPose: boy, girlPose: girl, boyOffset: bOff, girlOffset: gOff };
  }

  const activeStory: DanceStoryAction =
    storyAction ||
    (emotion === 'sad'
      ? 'sad_longing'
      : duetMode === 'partner_orbit'
        ? 'orbit_circle'
        : emotion === 'romantic'
          ? 'romantic_gaze'
          : 'celebration_sync');

  const phraseFrac = ((beatFloat / 8) % 1 + 1) % 1;
  const subHalf = phraseFrac < 0.5 ? 0 : 1;
  const holdBlend =
    Math.sin(Math.min(1, phraseFrac / 0.14) * Math.PI * 0.5) *
    Math.sin(Math.min(1, (1 - phraseFrac) / 0.14) * Math.PI * 0.5);

  const gIsLeft = gOff.x <= bOff.x;
  const gChestW = toWorld(girl.chest, gOff);
  const bChestW = toWorld(boy.chest, bOff);
  const gShInW = toWorld(gIsLeft ? girl.shoulderR : girl.shoulderL, gOff);
  const bShInW = toWorld(gIsLeft ? boy.shoulderL : boy.shoulderR, bOff);

  const midX = (gShInW.x + bShInW.x) * 0.5;
  const midZ = Math.max(gChestW.z, bChestW.z) + 0.21;

  const isHandClaspPhrase =
    activeStory === 'hand_hold_sway' || activeStory === 'underarm_twirl';

  if (activeStory === 'sad_longing') {
    // Expressive Contemporary/Indian Sad Storytelling: keep the full choreographed moves flowing (NO frozen identical arms!),
    // shifting couple facing & adding only a brief gentle inner-arm reach at phrase climax!
    const sadVariant = Math.floor(beatFloat / 8) % 3;
    const gTurnYaw =
      sadVariant === 0
        ? (subHalf === 0 ? (gIsLeft ? -0.24 : 0.24) : gIsLeft ? 0.36 : -0.36)
        : sadVariant === 1
          ? (gIsLeft ? 0.28 : -0.28)
          : (gIsLeft ? -0.14 : 0.14);
    const bTurnYaw =
      sadVariant === 0
        ? (subHalf === 0 ? (gIsLeft ? -0.34 : 0.34) : gIsLeft ? -0.40 : 0.40)
        : sadVariant === 1
          ? (gIsLeft ? -0.30 : 0.30)
          : (gIsLeft ? 0.14 : -0.14);
    girl = rotateUpperBodyAroundY(girl, gTurnYaw * holdBlend);
    boy = rotateUpperBodyAroundY(boy, bTurnYaw * holdBlend);

    // Only on the emotional climax tail (phraseFrac > 0.58) of alternate phrases, gently echo a single inner-arm tender reach!
    if (sadVariant !== 2 && phraseFrac > 0.58) {
      const climaxU = (phraseFrac - 0.58) / 0.42;
      const climaxBlend = Math.sin(climaxU * Math.PI) * 0.56;
      const reachY = (gChestW.y + bChestW.y) * 0.5 + (sadVariant === 0 ? -0.02 : 0.04);
      const gYearnW: Vec3 = { x: midX - (gIsLeft ? 0.075 : -0.075), y: reachY, z: midZ + 0.03 };
      const bYearnW: Vec3 = { x: midX + (gIsLeft ? 0.075 : -0.075), y: reachY + 0.02, z: midZ + 0.03 };

      const gInnerIK = gIsLeft
        ? solveArmIKTarget(girl.shoulderR, toLocal(gYearnW, gOff), girl.head, 1, climaxBlend, girl.elbowR, girl.wristR)
        : solveArmIKTarget(girl.shoulderL, toLocal(gYearnW, gOff), girl.head, -1, climaxBlend, girl.elbowL, girl.wristL);
      const bInnerIK = gIsLeft
        ? solveArmIKTarget(boy.shoulderL, toLocal(bYearnW, bOff), boy.head, -1, climaxBlend, boy.elbowL, boy.wristL)
        : solveArmIKTarget(boy.shoulderR, toLocal(bYearnW, bOff), boy.head, 1, climaxBlend, boy.elbowR, boy.wristR);

      girl = gIsLeft
        ? { ...girl, elbowR: gInnerIK.elbow, wristR: gInnerIK.wrist }
        : { ...girl, elbowL: gInnerIK.elbow, wristL: gInnerIK.wrist };
      boy = gIsLeft
        ? { ...boy, elbowL: bInnerIK.elbow, wristL: bInnerIK.wrist }
        : { ...boy, elbowR: bInnerIK.elbow, wristR: bInnerIK.wrist };
    }
  } else if (activeStory === 'heart_confession') {
    // Boy confesses love with hand over heart & welcoming palm; Girl turns toward him with shy Indian mudra!
    const faceIn = 0.34 * holdBlend;
    const peakBlend = Math.pow(holdBlend, 1.3) * 0.72;
    girl = rotateUpperBodyAroundY(girl, gIsLeft ? faceIn : -faceIn);
    boy = rotateUpperBodyAroundY(boy, gIsLeft ? -faceIn * 1.15 : faceIn * 1.15);

    const bHeartW = toWorld(
      addVec3(boy.chest, rotateY({ x: gIsLeft ? 0.02 : -0.02, y: 0.0, z: 0.18 }, boy.facingYaw)),
      bOff
    );
    const bWelcomeW: Vec3 = {
      x: midX + (gIsLeft ? 0.04 : -0.04),
      y: bChestW.y - 0.04,
      z: midZ + 0.04,
    };
    const bHeartIK = gIsLeft
      ? solveArmIKTarget(boy.shoulderR, toLocal(bHeartW, bOff), boy.head, 1, peakBlend, boy.elbowR, boy.wristR)
      : solveArmIKTarget(boy.shoulderL, toLocal(bHeartW, bOff), boy.head, -1, peakBlend, boy.elbowL, boy.wristL);
    const bOfferIK = gIsLeft
      ? solveArmIKTarget(boy.shoulderL, toLocal(bWelcomeW, bOff), boy.head, -1, peakBlend, boy.elbowL, boy.wristL)
      : solveArmIKTarget(boy.shoulderR, toLocal(bWelcomeW, bOff), boy.head, 1, peakBlend, boy.elbowR, boy.wristR);

    boy = gIsLeft
      ? { ...boy, elbowL: bOfferIK.elbow, wristL: bOfferIK.wrist, elbowR: bHeartIK.elbow, wristR: bHeartIK.wrist, handMudra: 'open_flare' }
      : { ...boy, elbowR: bOfferIK.elbow, wristR: bOfferIK.wrist, elbowL: bHeartIK.elbow, wristL: bHeartIK.wrist, handMudra: 'open_flare' };
    girl = {
      ...girl,
      headTilt: girl.headTilt + (gIsLeft ? -0.06 : 0.06) * holdBlend,
      handMudra: 'mudra',
    };
  } else if (activeStory === 'hand_hold_sway') {
    // Intimate angled partner sway holding inner hands gracefully in safe front space
    const faceIn = 0.28 * holdBlend;
    girl = rotateUpperBodyAroundY(girl, gIsLeft ? faceIn : -faceIn);
    boy = rotateUpperBodyAroundY(boy, gIsLeft ? -faceIn : faceIn);

    const claspY = (gChestW.y + bChestW.y) * 0.5 - 0.04 + Math.sin(tSec * 2.8) * 0.025;
    const gTargetW: Vec3 = { x: midX - (gIsLeft ? 0.022 : -0.022), y: claspY, z: midZ };
    const bTargetW: Vec3 = { x: midX + (gIsLeft ? 0.022 : -0.022), y: claspY + 0.008, z: midZ };
    if (gIsLeft) {
      const gIK = solveArmIKTarget(girl.shoulderR, toLocal(gTargetW, gOff), girl.head, 1, 0.82 * holdBlend, girl.elbowR, girl.wristR);
      const bIK = solveArmIKTarget(boy.shoulderL, toLocal(bTargetW, bOff), boy.head, -1, 0.82 * holdBlend, boy.elbowL, boy.wristL);
      girl = { ...girl, elbowR: gIK.elbow, wristR: gIK.wrist, handMudra: 'open_flare' };
      boy = { ...boy, elbowL: bIK.elbow, wristL: bIK.wrist, handMudra: 'open_flare' };
    } else {
      const gIK = solveArmIKTarget(girl.shoulderL, toLocal(gTargetW, gOff), girl.head, -1, 0.82 * holdBlend, girl.elbowL, girl.wristL);
      const bIK = solveArmIKTarget(boy.shoulderR, toLocal(bTargetW, bOff), boy.head, 1, 0.82 * holdBlend, boy.elbowR, boy.wristR);
      girl = { ...girl, elbowL: gIK.elbow, wristL: gIK.wrist, handMudra: 'open_flare' };
      boy = { ...boy, elbowR: bIK.elbow, wristR: bIK.wrist, handMudra: 'open_flare' };
    }
  } else if (activeStory === 'underarm_twirl') {
    // Boy holds romantic arch overhead while Girl spins cleanly in Bollywood/Kathak twirl!
    const archX = (gChestW.x + bChestW.x) * 0.5;
    const archY = Math.max(girl.head.y + gOff.y, boy.head.y + bOff.y) + 0.16;
    const archZ = Math.max(gChestW.z, bChestW.z) + 0.14;
    const gTargetW: Vec3 = { x: archX - (gIsLeft ? 0.022 : -0.022), y: archY, z: archZ };
    const bTargetW: Vec3 = { x: archX + (gIsLeft ? 0.022 : -0.022), y: archY + 0.015, z: archZ };

    const spinTheta = Math.sin(phraseFrac * Math.PI) * Math.PI * 2;
    girl = rotatePoseAroundY(girl, spinTheta * 0.72);
    boy = rotateUpperBodyAroundY(boy, (gIsLeft ? -0.24 : 0.24) * holdBlend);

    if (gIsLeft) {
      const gIK = solveArmIKTarget(girl.shoulderR, toLocal(gTargetW, gOff), girl.head, 1, 0.80 * holdBlend, girl.elbowR, girl.wristR);
      const bIK = solveArmIKTarget(boy.shoulderL, toLocal(bTargetW, bOff), boy.head, -1, 0.80 * holdBlend, boy.elbowL, boy.wristL);
      girl = { ...girl, elbowR: gIK.elbow, wristR: gIK.wrist, handMudra: 'open_flare' };
      boy = { ...boy, elbowL: bIK.elbow, wristL: bIK.wrist, handMudra: 'open_flare' };
    } else {
      const gIK = solveArmIKTarget(girl.shoulderL, toLocal(gTargetW, gOff), girl.head, -1, 0.80 * holdBlend, girl.elbowL, girl.wristL);
      const bIK = solveArmIKTarget(boy.shoulderR, toLocal(bTargetW, bOff), boy.head, 1, 0.80 * holdBlend, boy.elbowR, boy.wristR);
      girl = { ...girl, elbowL: gIK.elbow, wristL: gIK.wrist, handMudra: 'open_flare' };
      boy = { ...boy, elbowR: bIK.elbow, wristR: bIK.wrist, handMudra: 'open_flare' };
    }
  } else if (activeStory === 'playful_tease') {
    // Flirty Bollywood call-and-response: Girl dances cheekily forward with playful glance, Boy responds!
    const gYaw = (gIsLeft ? 0.24 : -0.24) * holdBlend;
    const bYaw = (gIsLeft ? -0.30 : 0.30) * holdBlend;
    girl = rotateUpperBodyAroundY(girl, gYaw);
    boy = rotateUpperBodyAroundY(boy, bYaw);
  } else if (activeStory === 'romantic_gaze') {
    // Tender eye contact & angled duet mirroring so Indian mudras & love feel palpable
    const faceIn = 0.28 * holdBlend;
    girl = rotateUpperBodyAroundY(girl, gIsLeft ? faceIn : -faceIn);
    boy = rotateUpperBodyAroundY(boy, gIsLeft ? -faceIn : faceIn);
  } else if (activeStory === 'orbit_circle') {
    const faceIn = 0.24 * holdBlend;
    girl = rotateUpperBodyAroundY(girl, gIsLeft ? faceIn : -faceIn);
    boy = rotateUpperBodyAroundY(boy, gIsLeft ? -faceIn : faceIn);
  } else {
    // celebration_sync: Joyful front-facing duet with periodic warm partner glances!
    const glance = Math.sin(phraseFrac * Math.PI) * 0.16;
    girl = rotateUpperBodyAroundY(girl, gIsLeft ? glance : -glance);
    boy = rotateUpperBodyAroundY(boy, gIsLeft ? -glance : glance);
  }

  // Push upper-arm, elbow, forearm-mid, wrist & fingertips completely clear of partner's head, torso/shoulders & legs!
  const pushPointOutFromPartner = (
    ptW: Vec3,
    partner: DancerSkeletonPose,
    pOff: Vec3,
    partnerIsBoy: boolean,
    scale = 1.0
  ): Vec3 => {
    const pChestW = toWorld(partner.chest, pOff);
    const pPelvisW = toWorld(partner.pelvis, pOff);
    const pHeadW = toWorld(partner.head, pOff);
    const pHipLW = toWorld(partner.hipL, pOff);
    const pKneeLW = toWorld(partner.kneeL, pOff);
    const pAnkleLW = toWorld(partner.ankleL, pOff);
    const pHipRW = toWorld(partner.hipR, pOff);
    const pKneeRW = toWorld(partner.kneeR, pOff);
    const pAnkleRW = toWorld(partner.ankleR, pOff);

    const torsoR = (partnerIsBoy ? 0.255 : 0.230) * scale;
    const legR = 0.195 * scale;
    const headR = 0.195 * scale;
    const fb = { x: ptW.x - pChestW.x, y: 0, z: ptW.z - pChestW.z + 0.1 };

    let out = pushPointClearOfSphere(ptW, pHeadW, headR, fb);
    out = pushPointClearOfSegment(out, pPelvisW, pChestW, torsoR, fb);
    out = pushPointClearOfSphere(out, pChestW, torsoR + 0.01, fb);
    out = pushPointClearOfSphere(out, pPelvisW, torsoR, fb);
    out = pushPointClearOfSegment(out, pHipLW, pKneeLW, legR, fb);
    out = pushPointClearOfSegment(out, pKneeLW, pAnkleLW, legR * 0.9, fb);
    out = pushPointClearOfSegment(out, pHipRW, pKneeRW, legR, fb);
    out = pushPointClearOfSegment(out, pKneeRW, pAnkleRW, legR * 0.9, fb);
    return out;
  };

  const clampAgainstPartner = (
    self: DancerSkeletonPose,
    selfOff: Vec3,
    selfIsGirl: boolean,
    partner: DancerSkeletonPose,
    partnerOff: Vec3,
    partnerIsBoy: boolean
  ): DancerSkeletonPose => {
    const pushArmChain = (shoulderL: Vec3, elbowL: Vec3, wristL: Vec3): { elbow: Vec3; wrist: Vec3 } => {
      const sW = toWorld(shoulderL, selfOff);
      const eW = pushPointOutFromPartner(toWorld(elbowL, selfOff), partner, partnerOff, partnerIsBoy, 0.88);
      const uMidW = pushPointOutFromPartner(lerpVec3(sW, eW, 0.5), partner, partnerOff, partnerIsBoy, 0.85);
      const eAdjW: Vec3 = {
        x: eW.x + (uMidW.x - (sW.x + eW.x) * 0.5),
        y: eW.y + (uMidW.y - (sW.y + eW.y) * 0.5),
        z: eW.z + (uMidW.z - (sW.z + eW.z) * 0.5),
      };

      let wW = pushPointOutFromPartner(toWorld(wristL, selfOff), partner, partnerOff, partnerIsBoy, 1.0);
      const fMidW = pushPointOutFromPartner(lerpVec3(eAdjW, wW, 0.5), partner, partnerOff, partnerIsBoy, 0.92);
      wW = {
        x: wW.x + (fMidW.x - (eAdjW.x + wW.x) * 0.5),
        y: wW.y + (fMidW.y - (eAdjW.y + wW.y) * 0.5),
        z: wW.z + (fMidW.z - (eAdjW.z + wW.z) * 0.5),
      };

      // Check fingertip (+0.068m past wrist) against partner
      const fx = wW.x - eAdjW.x;
      const fy = wW.y - eAdjW.y;
      const fz = wW.z - eAdjW.z;
      const fLen = Math.hypot(fx, fy, fz) || 1;
      const tipW: Vec3 = {
        x: wW.x + (fx / fLen) * 0.068,
        y: wW.y + (fy / fLen) * 0.068,
        z: wW.z + (fz / fLen) * 0.068,
      };
      const pushedTip = pushPointOutFromPartner(tipW, partner, partnerOff, partnerIsBoy, 0.96);
      wW = {
        x: wW.x + (pushedTip.x - tipW.x),
        y: wW.y + (pushedTip.y - tipW.y),
        z: wW.z + (pushedTip.z - tipW.z),
      };

      return { elbow: toLocal(eAdjW, selfOff), wrist: toLocal(wW, selfOff) };
    };

    const aL = pushArmChain(self.shoulderL, self.elbowL, self.wristL);
    const aR = pushArmChain(self.shoulderR, self.elbowR, self.wristR);

    const selfCleared = enforceSelfPoseClearance(
      { ...self, elbowL: aL.elbow, wristL: aL.wrist, elbowR: aR.elbow, wristR: aR.wrist },
      selfIsGirl
    );

    // Final hard post-clamp clearance check so arm clamping never pulls wrist back into partner!
    const finalWL = pushPointOutFromPartner(toWorld(selfCleared.wristL, selfOff), partner, partnerOff, partnerIsBoy, 1.0);
    const finalWR = pushPointOutFromPartner(toWorld(selfCleared.wristR, selfOff), partner, partnerOff, partnerIsBoy, 1.0);

    return {
      ...selfCleared,
      wristL: toLocal(finalWL, selfOff),
      wristR: toLocal(finalWR, selfOff),
    };
  };

  // Run 2 coupled solver passes for rock-solid self + partner clearance
  for (let pass = 0; pass < 2; pass++) {
    girl = clampAgainstPartner(girl, gOff, true, boy, bOff, true);
    boy = clampAgainstPartner(boy, bOff, false, girl, gOff, false);
  }

  if (!isHandClaspPhrase) {
    const separateWristPair = (gSide: 'L' | 'R', bSide: 'L' | 'R', minDist = 0.155) => {
      const gW = toWorld(gSide === 'L' ? girl.wristL : girl.wristR, gOff);
      const bW = toWorld(bSide === 'L' ? boy.wristL : boy.wristR, bOff);
      const vx = gW.x - bW.x;
      const vy = gW.y - bW.y;
      const vz = gW.z - bW.z;
      const d = Math.hypot(vx, vy, vz);
      if (d < minDist) {
        const push = (minDist - d) * 0.5;
        const nx = d > 0.001 ? vx / d : gIsLeft ? -1 : 1;
        const ny = d > 0.001 ? vy / d : 0;
        const nz = d > 0.001 ? vz / d : 0;
        const nextGW = toLocal({ x: gW.x + nx * push, y: gW.y + ny * push, z: gW.z + nz * push }, gOff);
        const nextBW = toLocal({ x: bW.x - nx * push, y: bW.y - ny * push, z: bW.z - nz * push }, bOff);
        if (gSide === 'L') {
          girl = enforceSelfPoseClearance({ ...girl, wristL: nextGW }, true);
        } else {
          girl = enforceSelfPoseClearance({ ...girl, wristR: nextGW }, true);
        }
        if (bSide === 'L') {
          boy = enforceSelfPoseClearance({ ...boy, wristL: nextBW }, false);
        } else {
          boy = enforceSelfPoseClearance({ ...boy, wristR: nextBW }, false);
        }
      }
    };
    separateWristPair('L', 'L');
    separateWristPair('L', 'R');
    separateWristPair('R', 'L');
    separateWristPair('R', 'R');
    // Re-verify partner clearance after wrist separation
    girl = clampAgainstPartner(girl, gOff, true, boy, bOff, true);
    boy = clampAgainstPartner(boy, bOff, false, girl, gOff, false);
  }

  return {
    boyPose: boy,
    girlPose: girl,
    boyOffset: bOff,
    girlOffset: gOff,
  };
}
