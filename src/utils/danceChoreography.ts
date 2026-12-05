export type DanceStyle = 'indian' | 'hiphop' | 'freestyle' | 'classic';
export type DanceCulturalRegion = 'indian' | 'pan_asian' | 'american' | 'fusion';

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
  | 'orbit_circle'
  | 'waist_embrace_sway'
  | 'both_hands_gaze'
  | 'shoulder_lean_sway'
  | 'shy_turn_pull_back'
  | 'bhangra_celebration';

export type DanceFingerPose =
  | 'relaxed'
  | 'mudra'
  | 'lotus'
  | 'heart_tender'
  | 'ballad_reach'
  | 'groove_curl'
  | 'point'
  | 'open_flare';

export interface DanceSectionCue {
  startSec: number;
  endSec: number;
  label: string;
  style: DanceStyle;
  culturalRegion?: DanceCulturalRegion;
  energy: number;
  tempoMultiplier: 0.5 | 1 | 2;
  boyMoveIndex: number;
  girlMoveIndex: number;
  altBoyMoveIndex: number;
  altGirlMoveIndex: number;
  moveSequence?: number[];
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
  // Pelvis anchor in character-height space (feet near y = 0, pelvis near y = 0.50, head near y = 0.92)
  pelvis: Vec3;
  waistMid: Vec3;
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
  wristPitchL: number; // flexion / extension along palm plane (rad)
  wristYawL: number; // radial / ulnar tilt (rad)
  wristRollL: number; // pronation / supination twist (rad)
  wristPitchR: number;
  wristYawR: number;
  wristRollR: number;
  handMudra: 'relaxed' | 'mudra' | 'fist_groove' | 'open_flare' | 'point';
  fingerPoseL: DanceFingerPose;
  fingerPoseR: DanceFingerPose;
  emotion: DanceEmotion;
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
                ? [4, 4, 8, 8]
                : f === 8
                  ? [8, 8, 8, 8]
                  : [2, 4, 4, 8]
              : f === 10
                ? [8, 8, 8, 8]
                : [2, 4, 4, 8];
      const beatsPerCycle = beatsCyclePool[(f + a) % beatsCyclePool.length];

      // Only clean full 360° turns (1 or -1) or smooth 0 — never half-turns that snap backward!
      const turnPool =
        style === 'classic'
          ? [0, 0, 0, 1, 0, -1]
          : style === 'indian'
            ? f === 8
              ? [1, -1, 1, 0]
              : [0, 0, 0, 0]
            : style === 'freestyle'
              ? [0, 0, 0, 1, 0, -1]
              : [0, 0, 0, 0];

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
        turnCount: style === 'indian' ? (f === 8 ? 1 : turnPool[(f + a) % turnPool.length]) : a === 6 && f === 10 ? 1 : turnPool[(f + a) % turnPool.length],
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

function lerpAngle(a: number, b: number, t: number): number {
  const diff = Math.atan2(Math.sin(b - a), Math.cos(b - a));
  return a + diff * t;
}

export function blendSkeletonPoses(
  a: DancerSkeletonPose,
  b: DancerSkeletonPose,
  rawT: number
): DancerSkeletonPose {
  const t = Math.max(0, Math.min(1, rawT));
  const ease = t * t * (3 - 2 * t);

  const facingYaw = lerpAngle(a.facingYaw, b.facingYaw, ease);
  const shoulderL = lerpVec3(a.shoulderL, b.shoulderL, ease);
  const shoulderR = lerpVec3(a.shoulderR, b.shoulderR, ease);

  // Blend arm offsets in body-local space so arms rotate WITH torso instead of slicing through chest!
  const blendLimbFromShoulder = (
    shA: Vec3,
    ptA: Vec3,
    yawA: number,
    shB: Vec3,
    ptB: Vec3,
    yawB: number,
    shOut: Vec3
  ): Vec3 => {
    const locA = rotateY({ x: ptA.x - shA.x, y: ptA.y - shA.y, z: ptA.z - shA.z }, -yawA);
    const locB = rotateY({ x: ptB.x - shB.x, y: ptB.y - shB.y, z: ptB.z - shB.z }, -yawB);
    return addVec3(shOut, rotateY(lerpVec3(locA, locB, ease), facingYaw));
  };

  return {
    pelvis: lerpVec3(a.pelvis, b.pelvis, ease),
    waistMid: lerpVec3(a.waistMid, b.waistMid, ease),
    chest: lerpVec3(a.chest, b.chest, ease),
    neck: lerpVec3(a.neck, b.neck, ease),
    head: lerpVec3(a.head, b.head, ease),
    headTilt: lerpNum(a.headTilt, b.headTilt, ease),
    headNod: lerpNum(a.headNod, b.headNod, ease),
    headGlideX: lerpNum(a.headGlideX, b.headGlideX, ease),
    shoulderL,
    elbowL: blendLimbFromShoulder(a.shoulderL, a.elbowL, a.facingYaw, b.shoulderL, b.elbowL, b.facingYaw, shoulderL),
    wristL: blendLimbFromShoulder(a.shoulderL, a.wristL, a.facingYaw, b.shoulderL, b.wristL, b.facingYaw, shoulderL),
    shoulderR,
    elbowR: blendLimbFromShoulder(a.shoulderR, a.elbowR, a.facingYaw, b.shoulderR, b.elbowR, b.facingYaw, shoulderR),
    wristR: blendLimbFromShoulder(a.shoulderR, a.wristR, a.facingYaw, b.shoulderR, b.wristR, b.facingYaw, shoulderR),
    hipL: lerpVec3(a.hipL, b.hipL, ease),
    kneeL: lerpVec3(a.kneeL, b.kneeL, ease),
    ankleL: lerpVec3(a.ankleL, b.ankleL, ease),
    hipR: lerpVec3(a.hipR, b.hipR, ease),
    kneeR: lerpVec3(a.kneeR, b.kneeR, ease),
    ankleR: lerpVec3(a.ankleR, b.ankleR, ease),
    facingYaw,
    torsoLeanX: lerpNum(a.torsoLeanX, b.torsoLeanX, ease),
    torsoLeanZ: lerpNum(a.torsoLeanZ, b.torsoLeanZ, ease),
    torsoTwist: lerpNum(a.torsoTwist, b.torsoTwist, ease),
    footPitchL: lerpNum(a.footPitchL, b.footPitchL, ease),
    footPitchR: lerpNum(a.footPitchR, b.footPitchR, ease),
    footYawL: lerpAngle(a.footYawL ?? a.facingYaw, b.footYawL ?? b.facingYaw, ease),
    footYawR: lerpAngle(a.footYawR ?? a.facingYaw, b.footYawR ?? b.facingYaw, ease),
    wristPitchL: lerpNum(a.wristPitchL, b.wristPitchL, ease),
    wristYawL: lerpNum(a.wristYawL, b.wristYawL, ease),
    wristRollL: lerpNum(a.wristRollL, b.wristRollL, ease),
    wristPitchR: lerpNum(a.wristPitchR, b.wristPitchR, ease),
    wristYawR: lerpNum(a.wristYawR, b.wristYawR, ease),
    wristRollR: lerpNum(a.wristRollR, b.wristRollR, ease),
    handMudra: ease >= 0.5 ? b.handMudra : a.handMudra,
    fingerPoseL: ease >= 0.5 ? b.fingerPoseL : a.fingerPoseL,
    fingerPoseR: ease >= 0.5 ? b.fingerPoseR : a.fingerPoseR,
    emotion: ease >= 0.5 ? b.emotion : a.emotion,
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
  const L1 = 0.160;
  const L2 = 0.115;
  const d = Math.max(0.10, Math.min(L1 + L2 - 0.004, distRaw));

  const ux = dx / (distRaw || 1);
  const uy = dy / (distRaw || 1);
  const uz = dz / (distRaw || 1);

  const projDist = (L1 * L1 - L2 * L2 + d * d) / (2 * d);
  const calcBend = Math.sqrt(Math.max(0, L1 * L1 - projDist * projDist));
  const bendMag = Math.max(0.105, calcBend * 1.75);

  // Knees track cleanly forward along facingYaw with prominent natural bending (zero stick-straight stiffness!)
  const fwdX = Math.sin(facingYaw) + sideSign * 0.06 * Math.cos(facingYaw);
  const fwdZ = Math.cos(facingYaw) - sideSign * 0.06 * Math.sin(facingYaw);
  // Orthogonalize bend direction against hip->ankle unit vector
  const dot = fwdX * ux + fwdZ * uz;
  let bx = fwdX - dot * ux;
  let by = -dot * uy - 0.52; // Strong forward knee bend bias so knees are visibly protruding and bending forward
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

  // Separate ankles cleanly matching natural 8.5cm human hip-joint spacing
  const adx = aL.x - aR.x;
  const adz = aL.z - aR.z;
  const aDist = Math.hypot(adx, adz);
  const minAnkleDist = 0.088;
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
  const minKneeDist = 0.088;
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
    waistMid?: Vec3;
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
  const L1 = 0.135;
  const L2 = 0.125;

  const outwardFallback: Vec3 = selfBody
    ? rotateY({ x: selfBody.sideSign * 0.64, y: 0.02, z: 0.76 }, selfBody.facingYaw)
    : { x: Math.sign(rawElbow.x - shoulder.x) || 1, y: 0.04, z: 0.72 };

  // Compute explicit head, neck, and back hair keep-out capsules so hands NEVER clip into hair or chest!
  const hairTop = headCenter;
  const hairBackMid =
    headCenter && selfBody
      ? addVec3(headCenter, rotateY({ x: 0, y: -0.068, z: selfBody.isGirl ? -0.052 : -0.032 }, selfBody.facingYaw))
      : undefined;
  const hairBackLow =
    selfBody
      ? addVec3(selfBody.chest, rotateY({ x: 0, y: selfBody.isGirl ? -0.070 : 0.02, z: selfBody.isGirl ? -0.075 : -0.050 }, selfBody.facingYaw))
      : undefined;

  const pushPointClearSelf = (pt: Vec3, isWristOrTip: boolean): Vec3 => {
    let out = pt;
    const pad = isWristOrTip ? 0.020 : 0.006;
    if (hairTop) {
      const headClearR = (selfBody?.isGirl ? 0.148 : 0.138) + pad;
      out = pushPointClearOfSphere(out, hairTop, headClearR, outwardFallback);
    }
    if (hairTop && hairBackMid) {
      const crownClearR = (selfBody?.isGirl ? 0.136 : 0.120) + pad;
      out = pushPointClearOfSegment(out, hairTop, hairBackMid, crownClearR, outwardFallback);
    }
    if (hairBackMid && hairBackLow && selfBody?.isGirl) {
      out = pushPointClearOfSegment(out, hairBackMid, hairBackLow, 0.134 + pad, outwardFallback);
    }
    if (selfBody) {
      // Accurate anatomical radii matching our sculpted slender torso & newly slimmed hips/thighs
      const torsoR = (selfBody.isGirl ? 0.102 : 0.120) + (isWristOrTip ? 0.018 : 0.004);
      out = pushPointClearOfSegment(out, selfBody.pelvis, selfBody.chest, torsoR, outwardFallback);
      if (selfBody.waistMid) {
        out = pushPointClearOfSphere(out, selfBody.waistMid, torsoR * 0.90, outwardFallback);
      }
      const chestShield = addVec3(selfBody.chest, rotateY({ x: 0, y: -0.018, z: 0.028 }, selfBody.facingYaw));
      out = pushPointClearOfSphere(out, chestShield, torsoR + 0.008, outwardFallback);
      const neckShield = addVec3(selfBody.chest, rotateY({ x: 0, y: 0.054, z: -0.004 }, selfBody.facingYaw));
      out = pushPointClearOfSphere(out, neckShield, 0.108 + pad, outwardFallback);
      const pelvisR = (selfBody.isGirl ? 0.104 : 0.110) + (isWristOrTip ? 0.018 : 0.004);
      out = pushPointClearOfSphere(out, selfBody.pelvis, pelvisR, outwardFallback);
      const thighR = isWristOrTip ? 0.084 : 0.068;
      out = pushPointClearOfSegment(out, selfBody.hipL, selfBody.kneeL, thighR, outwardFallback);
      out = pushPointClearOfSegment(out, selfBody.hipR, selfBody.kneeR, thighR, outwardFallback);
    }
    return out;
  };

  let safeE = pushPointClearSelf(rawElbow, false);
  let elbow: Vec3 = { ...safeE };
  let safeW = pushPointClearSelf(rawWrist, true);

  if (selfBody) {
    const chestCenter = selfBody.chest;
    const invYaw = -selfBody.facingYaw;
    const localE = rotateY({ x: safeE.x - chestCenter.x, y: safeE.y - chestCenter.y, z: safeE.z - chestCenter.z }, invYaw);
    if (selfBody.sideSign === -1) {
      localE.x = Math.min(-0.05, localE.x);
      localE.z = Math.max(-0.03, localE.z);
    } else {
      localE.x = Math.max(0.05, localE.x);
      localE.z = Math.max(-0.03, localE.z);
    }
    safeE = addVec3(chestCenter, rotateY(localE, selfBody.facingYaw));

    const localW = rotateY({ x: safeW.x - chestCenter.x, y: safeW.y - chestCenter.y, z: safeW.z - chestCenter.z }, invYaw);
    if (selfBody.sideSign === -1) {
      localW.x = Math.min(-0.04, localW.x);
      localW.z = Math.max(-0.05, localW.z);
    } else {
      localW.x = Math.max(0.04, localW.x);
      localW.z = Math.max(-0.05, localW.z);
    }
    safeW = addVec3(chestCenter, rotateY(localW, selfBody.facingYaw));
  }

  for (let iter = 0; iter < 3; iter++) {
    const midU: Vec3 = {
      x: (shoulder.x + safeE.x) * 0.5,
      y: (shoulder.y + safeE.y) * 0.5,
      z: (shoulder.z + safeE.z) * 0.5,
    };
    const safeMidU = pushPointClearSelf(midU, false);
    safeE = pushPointClearSelf(
      {
        x: safeE.x + (safeMidU.x - midU.x) * 1.3,
        y: safeE.y + (safeMidU.y - midU.y) * 1.3,
        z: safeE.z + (safeMidU.z - midU.z) * 1.3,
      },
      false
    );

    const ex = safeE.x - shoulder.x;
    const ey = safeE.y - shoulder.y;
    const ez = safeE.z - shoulder.z;
    const eLen = Math.hypot(ex, ey, ez) || 1;
    const ux = ex / eLen;
    const uy = ey / eLen;
    const uz = ez / eLen;
    elbow = {
      x: shoulder.x + ux * L1,
      y: shoulder.y + uy * L1,
      z: shoulder.z + uz * L1,
    };

    safeW = pushPointClearSelf(safeW, true);
    const fdx = safeW.x - elbow.x;
    const fdy = safeW.y - elbow.y;
    const fdz = safeW.z - elbow.z;
    const fdLen = Math.hypot(fdx, fdy, fdz) || 1;
    const rawTip: Vec3 = {
      x: safeW.x + (fdx / fdLen) * 0.095,
      y: safeW.y + (fdy / fdLen) * 0.095,
      z: safeW.z + (fdz / fdLen) * 0.095,
    };
    const safeTip = pushPointClearSelf(rawTip, true);
    safeW = {
      x: safeW.x + (safeTip.x - rawTip.x),
      y: safeW.y + (safeTip.y - rawTip.y),
      z: safeW.z + (safeTip.z - rawTip.z),
    };

    const midF: Vec3 = {
      x: (elbow.x + safeW.x) * 0.5,
      y: (elbow.y + safeW.y) * 0.5,
      z: (elbow.z + safeW.z) * 0.5,
    };
    const safeMidF = pushPointClearSelf(midF, false);
    safeW = {
      x: safeW.x + (safeMidF.x - midF.x) * 1.25,
      y: safeW.y + (safeMidF.y - midF.y) * 1.25,
      z: safeW.z + (safeMidF.z - midF.z) * 1.25,
    };
    safeW = pushPointClearSelf(safeW, true);

    // Prevent unrealistic chicken-wing elbow folding & preserve exact L2 forearm length!
    let wx = safeW.x - elbow.x;
    let wy = safeW.y - elbow.y;
    let wz = safeW.z - elbow.z;
    const wLen = Math.hypot(wx, wy, wz) || 1;
    let fux = wx / wLen;
    let fuy = wy / wLen;
    let fuz = wz / wLen;
    // Elbow flexion dot product against (-upperArm): prevent sharpest hyper-fold (< -0.62 -> ~51° min angle)
    const foldDot = -(ux * fux + uy * fuy + uz * fuz);
    if (foldDot > 0.62) {
      // Blend forearm direction smoothly away from upper arm so elbow never collapses awkwardly!
      const pushOut = foldDot - 0.62;
      fux += ux * pushOut * 1.4;
      fuy += uy * pushOut * 1.4;
      fuz += uz * pushOut * 1.4;
      const nLen = Math.hypot(fux, fuy, fuz) || 1;
      fux /= nLen;
      fuy /= nLen;
      fuz /= nLen;
    }
    safeW = {
      x: elbow.x + fux * L2,
      y: elbow.y + fuy * L2,
      z: elbow.z + fuz * L2,
    };
    safeE = elbow;
  }

  return { elbow, wrist: safeW };
}

function enforceSelfPoseClearance(pose: DancerSkeletonPose, isGirl: boolean): DancerSkeletonPose {
  const selfBodyL = {
    pelvis: pose.pelvis,
    waistMid: pose.waistMid,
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
  const minSelfWrists = 0.098;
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
  const shift = Math.sin(tSec * 0.68 + (isGirl ? 1.9 : 0.2)) * (isGirl ? 0.020 : 0.013);
  const glance = Math.sin(tSec * 0.52) * (role === 'boy' ? 0.13 : -0.15);

  const shoulderW = role === 'boy' ? 0.106 : 0.078;
  const hipW = isGirl ? 0.0415 : 0.0435;
  const heelRaise = 0.034;

  // Healthy upright standing human posture (soft ~14° knee relaxation instead of awkward squat!)
  const pelvis: Vec3 = {
    x: (isGirl ? 0.010 : 0) + shift,
    y: (isGirl ? 0.508 : 0.508) + breath * 0.25,
    z: 0,
  };
  const chest: Vec3 = {
    x: pelvis.x * 0.35 + (isGirl ? -0.007 : 0),
    y: pelvis.y + 0.230 + breath,
    z: 0.012,
  };
  const waistMid: Vec3 = {
    x: (pelvis.x + chest.x) * 0.5 + (isGirl ? 0.002 : 0),
    y: (pelvis.y + chest.y) * 0.5,
    z: (pelvis.z + chest.z) * 0.5 + 0.004,
  };
  const neck: Vec3 = {
    x: chest.x + (isGirl ? -0.002 : 0),
    y: chest.y + 0.058 + breath * 0.35,
    z: 0.006,
  };
  const head: Vec3 = {
    x: neck.x,
    y: neck.y + 0.072 + breath * 0.25,
    z: 0.008,
  };

  const torsoLeanX = (chest.x - pelvis.x) * 0.8;
  const torsoLeanZ = 0.016;
  const torsoTwist = glance * 0.35;
  const chestYaw = glance + torsoTwist * 0.55;

  const shoulderL = addVec3(chest, rotateYXZ({ x: -shoulderW, y: 0.008, z: 0 }, torsoLeanZ, chestYaw, -torsoLeanX * 0.75));
  const shoulderR = addVec3(chest, rotateYXZ({ x: shoulderW, y: 0.008, z: 0 }, torsoLeanZ, chestYaw, -torsoLeanX * 0.75));

  const hipL = addVec3(pelvis, rotateY({ x: -hipW, y: isGirl ? -0.013 : -0.016, z: 0 }, glance * 0.25));
  const hipR = addVec3(pelvis, rotateY({ x: hipW, y: isGirl ? -0.019 : -0.016, z: 0 }, glance * 0.25));

  const rawAnkleL: Vec3 =
    isGirl
      ? { x: -hipW - 0.008, y: heelRaise, z: 0.018 }
      : { x: -hipW - 0.014, y: heelRaise, z: 0.008 };
  const girlIdleHeelLift = isGirl ? 0.10 : 0;
  const rawAnkleR: Vec3 =
    isGirl
      ? { x: hipW + 0.010, y: heelRaise + Math.sin(girlIdleHeelLift) * 0.052, z: -0.010 }
      : { x: hipW + 0.014, y: heelRaise, z: 0.012 };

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
    waistMid,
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
    wristPitchL: 0.10 + breath * 4,
    wristYawL: -0.04,
    wristRollL: 0.14,
    wristPitchR: 0.10 + breath * 4,
    wristYawR: 0.04,
    wristRollR: -0.14,
    handMudra: 'relaxed',
    fingerPoseL: 'relaxed',
    fingerPoseR: 'relaxed',
    emotion: 'romantic',
    smileIntensity: 0.45,
    skirtSpinEnergy: 0,
  };
}

/** Infer emotional undertone directly from a live lyric line (Bengali, Hindi, or English) */
export function inferLyricSentiment(lyricText?: string): DanceEmotion | null {
  if (!lyricText) return null;
  const t = lyricText.toLowerCase();
  if (
    /কান্না|কষ্ট|বিরহ|হারিয়ে|হারা|ব্যথা|অশ্রু|চোখের জল|একলা|একা|দুঃখ|বেদনা|ছেড়ে|চলে গে|মনে পড়ে|শূন্য|আঁধার|darde|dard|judai|bewafa|rona|tanhai|tanha|khoya|alvida|gham|aansu|bikhar|toot|cry|tears|broken|lonely|pain|miss you|goodbye|hurt|empty|sorrow/.test(
      t
    )
  ) {
    return 'sad';
  }
  if (
    /ভালোবাসা|ভালোবাসি|ভালবাস|প্রেম|প্রিয়|হৃদয়|মন|তোমায়|তোমার|চাঁদ|আদর|জড়িয়ে|স্বপ্ন|ishq|pyaar|pyar|mohabbat|dil|jaan|sanam|humdum|khwab|tere bina|love|heart|kiss|forever|darling|hold me/.test(
      t
    )
  ) {
    return 'romantic';
  }
  if (
    /নাচ|উৎসব|আনন্দ|হাসি|খুশি|রঙ|পাগল|ঝুম|তালে|jhoom|nach|nacho|party|khushi|mast|dhol|dj|dance|celebrate|jump|shine|happy|night|fire/.test(
      t
    )
  ) {
    return 'energetic';
  }
  return null;
}

/** Pick varied non-repetitive freestyle moves across a section's moveSequence + cultural flavor + live lyric/sound energy */
export function resolvePhraseChoreography(params: {
  section: DanceSectionCue;
  beatFloat: number;
  liveEnergy: number;
  activeLyricText?: string;
}): {
  boyMove: DanceMoveDef;
  girlMove: DanceMoveDef;
  emotion: DanceEmotion;
  culturalRegion: DanceCulturalRegion;
  mirrorSign: 1 | -1;
} {
  const { section, beatFloat, liveEnergy, activeLyricText } = params;
  const lyricMood = inferLyricSentiment(activeLyricText);
  const emotion: DanceEmotion = lyricMood ?? section.emotion ?? 'romantic';
  const region: DanceCulturalRegion =
    section.culturalRegion ??
    (section.style === 'indian'
      ? 'indian'
      : section.style === 'hiphop' || section.style === 'classic'
        ? 'american'
        : 'fusion');

  // Keep an 8-beat phrase floor so spins NEVER get cut off mid-turn and snap!
  const beatsPerPhrase = emotion === 'sad' || section.style === 'classic' ? 8 : liveEnergy > 0.78 ? 8 : 8;
  const phraseSlot = Math.max(0, Math.floor(beatFloat / beatsPerPhrase));

  const seq =
    Array.isArray(section.moveSequence) && section.moveSequence.length >= 2
      ? section.moveSequence
      : [
          section.boyMoveIndex,
          section.altBoyMoveIndex,
          (section.boyMoveIndex + 19) % 96,
          (section.altBoyMoveIndex + 23) % 96,
        ];

  let boyIdx = seq[phraseSlot % seq.length];
  // On sudden high sound swells or lyrical changes, swap to a richer expressive arm offset
  if (emotion === 'sad') {
    const calmFootBases = [40, 48, 64, 80, 32];
    const footId = Math.floor(boyIdx / 8);
    if (footId === 0 || footId === 1 || footId === 7 || footId === 11) {
      boyIdx = calmFootBases[phraseSlot % calmFootBases.length] + (boyIdx % 8);
    }
  } else if (liveEnergy > 0.82 && phraseSlot % 2 === 1 && section.style === 'freestyle') {
    boyIdx = (boyIdx + 8) % 96;
  }

  // Girl shares foot family when stepping together (cohesion), with complementary expressive arm variation
  const rawGirlBase = phraseSlot % 2 === 0 ? section.girlMoveIndex : section.altGirlMoveIndex;
  const girlIdx =
    section.duetMode === 'call_response'
      ? (rawGirlBase + phraseSlot * 3) % 96
      : (Math.floor(boyIdx / 8) * 8 + ((rawGirlBase + (phraseSlot % 3)) % 8)) % 96;

  // Blend style slightly when in fusion/freestyle for Pan-Asian & American lyrical flow
  const subStyle: DanceStyle =
    region === 'pan_asian' && phraseSlot % 3 === 1
      ? 'freestyle'
      : region === 'american' && emotion === 'sad'
        ? 'classic'
        : section.style;

  const boyMove = getDanceMove(subStyle, boyIdx);
  const girlMove = getDanceMove(subStyle, girlIdx);

  const useMirroredDuet =
    section.duetMode === 'mirror' ||
    section.duetMode === 'partner_orbit' ||
    section.storyAction === 'hand_hold_sway' ||
    section.storyAction === 'both_hands_gaze' ||
    section.storyAction === 'waist_embrace_sway' ||
    section.storyAction === 'shoulder_lean_sway' ||
    section.storyAction === 'romantic_gaze' ||
    section.storyAction === 'sad_longing' ||
    section.storyAction === 'heart_confession';
  const mirrorSign: 1 | -1 = useMirroredDuet && section.duetMode !== 'sync' ? -1 : 1;

  return { boyMove, girlMove, emotion, culturalRegion: region, mirrorSign };
}

/** Evaluate full 3D articulated human pose with natural knee cushion, spinal S-curve, 3-axis wrist waves, & multi-culture choreography */
export function evaluateDanceMovePose(
  move: DanceMoveDef,
  role: 'boy' | 'girl',
  beatFloat: number,
  liveEnergy: number,
  mirrorSign: 1 | -1 = 1,
  emotion: DanceEmotion = 'romantic',
  culturalRegion: DanceCulturalRegion = 'fusion'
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
  const isRhythmicGroove =
    !isLyricalPhrase &&
    (move.style === 'hiphop' ||
      move.style === 'freestyle' ||
      isJoyful ||
      f === 0 ||
      f === 1 ||
      f === 2 ||
      f === 3 ||
      f === 7 ||
      f === 11);
  const eng = (0.72 + liveEnergy * 0.52) * (isSad ? 0.92 : 1.0);

  // Subtle organic human phrasing variation across phrases so even the same family feels alive
  const phraseCycle = Math.floor(beatFloat / 4);
  const phraseFlourish = Math.sin(phraseCycle * 1.7 + (isGirl ? 0.4 : 0));

  const beatGroove =
    justDancePocketDrop(beatW, eng, isRhythmicGroove) * move.bounceAmp * (isGirl ? 0.72 : 0.90);
  const lyricalBreathDip = isLyricalPhrase ? (0.5 - 0.5 * Math.cos(cyc)) * 0.022 : 0;
  const weightShift =
    justDanceAttackHold(halfBeatW, isGirl ? move.sharpness * 0.60 : move.sharpness * 0.82) * mirrorSign;
  const doubleSway =
    justDanceAttackHold(cyc, isGirl ? move.sharpness * 0.58 : move.sharpness * 0.76) * mirrorSign;

  // Unhurried, continuous 8-beat full 360° human turn (never stops backwards or teleports!)
  let facingYaw = weightShift * (isGirl ? 0.19 : 0.15);
  let headSpotBias = 0;
  let isSpinningNow = false;
  if (Math.abs(move.turnCount) > 0.1 && !isSad) {
    const turnBeats = 8;
    const cycUnit = ((beatFloat / turnBeats) % 1 + 1) % 1;
    if (cycUnit > 0.12 && cycUnit < 0.88) {
      const spinU = (cycUnit - 0.12) / 0.76;
      const smoothSpin = spinU * spinU * (3 - 2 * spinU);
      const dir = Math.sign(move.turnCount);
      const turnYaw = smoothSpin * dir * Math.PI * 2 * mirrorSign;
      facingYaw += turnYaw;
      headSpotBias = -Math.sin(spinU * Math.PI) * 0.22 * dir * mirrorSign;
      isSpinningNow = Math.sin(spinU * Math.PI) > 0.12;
    }
  } else if (isSad && f === 8) {
    // Slow mournful glance-away sway on sad songs
    const slowTurn = Math.sin(cyc * 0.5) * 0.42 * mirrorSign;
    facingYaw += slowTurn;
    headSpotBias = -slowTurn * 0.45;
  } else {
    facingYaw += doubleSway * move.torsoTwistAmp * 0.34;
  }

  const shoulderW = isGirl ? 0.078 : 0.106;
  const hipW = isGirl ? 0.0415 : 0.0435;
  const baseFloorAnkleY = 0.034;
  const ballLen = 0.056; // distance from ankle center to front ball-of-foot pivot
  const stanceX = isGirl ? hipW + 0.010 : hipW + 0.015;

  let footLX = -stanceX;
  let footRX = stanceX;
  let footLY = baseFloorAnkleY;
  let footRY = baseFloorAnkleY;
  let footLZ = 0;
  let footRZ = 0;
  let footPitchL = 0;
  let footPitchR = 0;

  let pelvisX = 0;
  let pelvisZ =
    (justDanceAttackHold(beatW - 0.2, 0.42) * 0.016 + Math.cos(cyc) * 0.010) * (isSad ? 0.85 : 1.0);
  // Upright athletic human height (soft natural knee bounce instead of permanently squatting!)
  const naturalKneePlie = move.kneeBendBase * (isSad ? 0.28 : 0.24);
  let pelvisY =
    (isGirl ? 0.505 : 0.504) -
    naturalKneePlie -
    (isRhythmicGroove ? 0.008 : 0.003) -
    beatGroove * 0.30 -
    lyricalBreathDip * 0.45;

  const strideScale = (isGirl ? 0.88 : 1.0) * (isSad ? 0.92 : 1.0);
  const bar4Raw = ((beatFloat * 0.35) % 1 + 1) % 1;
  const bar4U = mirrorSign < 0 ? (bar4Raw + 0.5) % 1 : bar4Raw;
  const beat2Raw = ((beatFloat * 0.70) % 1 + 1) % 1;
  const beat2U = mirrorSign < 0 ? (beat2Raw + 0.5) % 1 : beat2Raw;

  // Grounded toe-ball pivot helper: keeps front ball of shoe pinned ON road y=0 when heel rises!
  const applyHeelLiftL = (heelAngle: number) => {
    const a = Math.max(0, Math.min(0.45, heelAngle));
    footPitchL = a;
    footLY = Math.max(footLY, baseFloorAnkleY + Math.sin(a) * ballLen);
  };
  const applyHeelLiftR = (heelAngle: number) => {
    const a = Math.max(0, Math.min(0.45, heelAngle));
    footPitchR = a;
    footRY = Math.max(footRY, baseFloorAnkleY + Math.sin(a) * ballLen);
  };

  // Weighted step-touch: supporting leg stays 100% locked flat on road while free leg steps cleanly & plants!
  const applyStepTouch4Beat = (sx: number, sz: number, liftH: number) => {
    const clampedLift = Math.min(0.065, liftH * 1.25);
    if (bar4U < 0.25) {
      const u = bar4U * 4;
      const s = u * u * (3 - 2 * u);
      const air = Math.pow(Math.sin(u * Math.PI), 1.35);
      footLX = -stanceX - s * sx;
      footLZ = s * sz;
      // Heel rises off toe-ball cleanly at start, clears just enough to step, then lands flat at u=1
      footLY = baseFloorAnkleY + air * clampedLift + Math.sin(s * Math.PI * 0.5) * 0.002 * (1 - s);
      footPitchL = air * 0.22;
      // Trailing right foot rolls onto toe-ball cleanly on road (never floating!)
      applyHeelLiftR(s * 0.14);
      pelvisX = -s * sx * 0.76;
      pelvisY -= Math.max(0, (s - 0.65) / 0.35) * 0.012;
    } else if (bar4U < 0.50) {
      const u = (bar4U - 0.25) * 4;
      const s = u * u * (3 - 2 * u);
      const air = Math.pow(Math.sin(u * Math.PI), 1.35);
      // Left foot planted rock-solid flat!
      footLX = -stanceX - sx;
      footLZ = sz;
      footLY = baseFloorAnkleY;
      footPitchL = 0;

      const rxTarget = -sx + stanceX * 0.84;
      footRX = stanceX + s * (rxTarget - stanceX);
      footRZ = s * sz * 0.85;
      footRY = baseFloorAnkleY + air * clampedLift * 0.82;
      footPitchR = air * 0.26;
      pelvisX = -sx * 0.76 + s * (sx * 0.14);
    } else if (bar4U < 0.75) {
      const u = (bar4U - 0.50) * 4;
      const s = u * u * (3 - 2 * u);
      const air = Math.pow(Math.sin(u * Math.PI), 1.35);
      footLX = -stanceX - sx;
      footLZ = sz;
      applyHeelLiftL(s * 0.14);

      const rxStart = -sx + stanceX * 0.84;
      footRX = rxStart + s * (stanceX - rxStart);
      footRZ = sz * 0.85 * (1 - s);
      footRY = baseFloorAnkleY + air * clampedLift;
      footPitchR = air * 0.22;
      pelvisX = -sx * 0.62 + s * (sx * 0.62 + stanceX * 0.42);
      pelvisY -= Math.max(0, (s - 0.65) / 0.35) * 0.012;
    } else {
      const u = (bar4U - 0.75) * 4;
      const s = u * u * (3 - 2 * u);
      const air = Math.pow(Math.sin(u * Math.PI), 1.35);
      // Right foot planted rock-solid flat!
      footRY = baseFloorAnkleY;
      footPitchR = 0;

      footLX = -stanceX - sx * (1 - s);
      footLZ = sz * (1 - s);
      footLY = baseFloorAnkleY + air * clampedLift * 0.82;
      footPitchL = air * 0.26;
      pelvisX = stanceX * 0.42 * (1 - s);
    }
  };

  // Weighted tap/step: stance foot stays locked flat; tapping foot touches road on peak/release!
  const applyTapKick2Beat = (lx: number, lz: number, rx: number, rz: number, liftH: number, pitchAmt: number) => {
    const safeLift = Math.min(0.072, liftH * 1.35);
    if (beat2U < 0.5) {
      const u = beat2U * 2;
      const arc = Math.sin(u * Math.PI);
      const tapDip = Math.pow(arc, 0.75);
      footLX = -stanceX;
      footLY = baseFloorAnkleY;
      footPitchL = 0;

      footRX = stanceX + tapDip * rx;
      footRZ = tapDip * rz;
      // Lift during travel (u=0.25 & u=0.75), touch toe-ball down crisply at tap peak (u=0.5)!
      const travelLift = Math.sin(u * Math.PI * 2);
      footRY = baseFloorAnkleY + Math.max(0, Math.abs(travelLift) * safeLift * 0.75) + Math.sin(arc * pitchAmt * 0.5) * ballLen * 0.7;
      footPitchR = arc * pitchAmt * 0.52;
      pelvisX = -tapDip * 0.036;
    } else {
      const u = (beat2U - 0.5) * 2;
      const arc = Math.sin(u * Math.PI);
      const tapDip = Math.pow(arc, 0.75);
      footRX = stanceX;
      footRY = baseFloorAnkleY;
      footPitchR = 0;

      footLX = -stanceX + tapDip * lx;
      footLZ = tapDip * lz;
      const travelLift = Math.sin(u * Math.PI * 2);
      footLY = baseFloorAnkleY + Math.max(0, Math.abs(travelLift) * safeLift * 0.75) + Math.sin(arc * pitchAmt * 0.5) * ballLen * 0.7;
      footPitchL = arc * pitchAmt * 0.52;
      pelvisX = tapDip * 0.036;
    }
  };

  if (f === 0) {
    applyTapKick2Beat(-move.strideAmp * 0.46 * strideScale, 0.072, move.strideAmp * 0.46 * strideScale, 0.072, 0.048, 0.34);
  } else if (f === 1) {
    const stampCycle = ((beatFloat * 1.0) % 1 + 1) % 1;
    if (stampCycle < 0.5) {
      const arc = Math.sin(stampCycle * 2 * Math.PI);
      footRY = baseFloorAnkleY;
      footPitchR = 0;
      applyHeelLiftL(arc * 0.28);
      footLY += arc * 0.016;
      pelvisX = 0.020;
    } else {
      const arc = Math.sin((stampCycle - 0.5) * 2 * Math.PI);
      footLY = baseFloorAnkleY;
      footPitchL = 0;
      applyHeelLiftR(arc * 0.28);
      footRY += arc * 0.016;
      pelvisX = -0.020;
    }
  } else if (f === 2) {
    const thumka = justDanceAttackHold(beatW, 0.72) * (isGirl ? 1.0 : 0.78) * mirrorSign;
    pelvisX = thumka * move.hipSwingAmp * 0.76;
    pelvisZ += Math.sin(beatW * 2) * 0.014;
    footLX = -stanceX - 0.034;
    footRX = stanceX + 0.034;
    // Grounded toe-ball pivot: only heel lifts off road when popping hip!
    applyHeelLiftL(Math.max(0, thumka) * 0.24);
    applyHeelLiftR(Math.max(0, -thumka) * 0.24);
  } else if (f === 3) {
    applyTapKick2Beat(hipW * 0.80, 0.10, -hipW * 0.80, 0.10, 0.044, 0.28);
  } else if (f === 4) {
    const stampCycle = ((beatFloat * 0.5) % 1 + 1) % 1;
    pelvisY -= 0.018;
    footLX = -hipW - 0.030;
    footRX = hipW + 0.030;
    if (stampCycle < 0.5) {
      const arc = Math.sin(stampCycle * 2 * Math.PI);
      applyHeelLiftL(arc * 0.22);
      footLY += arc * 0.012;
    } else {
      const arc = Math.sin((stampCycle - 0.5) * 2 * Math.PI);
      applyHeelLiftR(arc * 0.22);
      footRY += arc * 0.012;
    }
  } else if (f === 5) {
    applyStepTouch4Beat(0.112 * strideScale, 0.022, 0.038);
  } else if (f === 6) {
    // Contemporary Viraha / Sad Emotional Lunge & Trailing Foot
    applyStepTouch4Beat(0.124 * strideScale, 0.032, 0.034);
  } else if (f === 7) {
    applyTapKick2Beat(-0.056 * strideScale, -0.072, 0.056 * strideScale, -0.072, 0.038, 0.30);
  } else if (f === 8) {
    // Chakar pivot turn: alternate grounded ball-of-foot pivot & flat plant!
    const pivotCycle = ((beatFloat * 0.5) % 1 + 1) % 1;
    const arc = Math.sin(pivotCycle * Math.PI);
    footLX = -stanceX + 0.008;
    footRX = stanceX - 0.008;
    applyHeelLiftL(arc * 0.20);
    applyHeelLiftR((1 - arc) * 0.12);
  } else if (f === 9) {
    applyStepTouch4Beat(0.076 * strideScale, 0.082 * strideScale, 0.038);
  } else if (f === 10) {
    const dip = Math.pow(0.5 - 0.5 * Math.cos(cyc), 1.35);
    pelvisY -= dip * 0.022;
    pelvisX = justDanceAttackHold(cyc, 0.42) * 0.044 * mirrorSign;
    footLX = -stanceX - 0.026;
    footRX = stanceX + 0.026;
    applyHeelLiftL(Math.max(0, Math.sin(cyc)) * 0.16);
    applyHeelLiftR(Math.max(0, -Math.sin(cyc)) * 0.16);
  } else {
    applyTapKick2Beat(-move.strideAmp * 0.42 * strideScale, 0.086, move.strideAmp * 0.42 * strideScale, 0.086, 0.044, 0.32);
  }

  footLY = Math.max(baseFloorAnkleY, footLY);
  footRY = Math.max(baseFloorAnkleY, footRY);

  const pelvis: Vec3 = { x: pelvisX, y: pelvisY, z: pelvisZ };

  // Subtle natural waist-to-hip sway driving pelvisBone tilt without twisting legs crookedly
  const hipTilt = (isGirl ? -0.011 : -0.006) * weightShift;
  const hipL = addVec3(pelvis, rotateY({ x: -hipW, y: -0.016 + hipTilt, z: 0 }, facingYaw));
  const hipR = addVec3(pelvis, rotateY({ x: hipW, y: -0.016 - hipTilt, z: 0 }, facingYaw));

  const spinAnkleYaw = Math.abs(move.turnCount) > 0.1 && !isSad ? facingYaw : 0;
  const rawAnkleL = rotateY({ x: footLX, y: footLY, z: footLZ }, spinAnkleYaw);
  const rawAnkleR = rotateY({ x: footRX, y: footRY, z: footRZ }, spinAnkleYaw);

  const legs = enforceSelfLegClearance(hipL, rawAnkleL, hipR, rawAnkleR, facingYaw);

  // Fluid Human Upper-Body Phrasing: Multi-Joint Spine S-Curve + Chest Isolation + Clavicle Sway
  const torsoTwist =
    justDanceAttackHold(halfBeatW, move.sharpness * 0.78) * move.torsoTwistAmp * mirrorSign * (isSad ? 0.90 : 1.0);
  const chestPopZ = isLyricalPhrase
    ? justDanceAttackHold(cyc - 0.35, 0.42) * 0.032 * eng + (isSad ? Math.sin(cyc) * 0.014 : 0)
    : move.style === 'hiphop' || culturalRegion === 'pan_asian'
      ? Math.pow(Math.max(0, Math.sin(beatW)), 1.6) * 0.036 * eng
      : justDanceAttackHold(beatW - 0.45, 0.52) * 0.024 * eng;
  const ribSlideX =
    justDanceAttackHold(halfBeatW - 0.30, 0.48) * (isGirl ? -0.064 : -0.046) * mirrorSign +
    Math.sin(cyc) * 0.016;
  const shoulderGrooveTilt = isLyricalPhrase
    ? justDanceAttackHold(cyc - 0.25, 0.40) * move.shoulderPump * 0.92 * mirrorSign
    : justDanceAttackHold(beatW, 0.62) * move.shoulderPump * eng * (isGirl ? 1.15 : 1.38);
  const torsoLeanX = ribSlideX * 1.32 + shoulderGrooveTilt;
  const torsoLeanZ = isLyricalPhrase
    ? Math.sin(cyc - 0.35) * 0.068 + (isSad ? 0.045 + Math.max(0, Math.sin(cyc * 0.5)) * 0.055 : 0) + (isGirl ? -0.010 : 0.014)
    : (move.style === 'hiphop'
        ? 0.062 + beatGroove * 0.78 + chestPopZ * 1.25
        : Math.sin(cyc - 0.40) * 0.056 + beatGroove * 0.48) + (isGirl ? -0.010 : 0.016);

  const chestOffset = rotateY({ x: ribSlideX, y: 0.228 - Math.abs(torsoLeanZ) * 0.048, z: chestPopZ }, facingYaw);
  const chest: Vec3 = addVec3(pelvis, chestOffset);
  const waistMid: Vec3 = {
    x: pelvis.x * 0.48 + chest.x * 0.52,
    y: (pelvis.y + chest.y) * 0.5,
    z: pelvis.z * 0.48 + chest.z * 0.52,
  };

  const chestYaw = facingYaw + torsoTwist * 0.58;
  const chestPitch = torsoLeanZ;
  const chestRoll = -torsoLeanX * 0.74;

  const neck: Vec3 = addVec3(chest, rotateYXZ({ x: 0, y: 0.058, z: 0.005 }, chestPitch, chestYaw, chestRoll));
  const headGlideX =
    move.style === 'indian' && !isSad ? justDanceAttackHold(beatW, 0.48) * (isGirl ? 0.014 : 0.008) * mirrorSign : 0;
  const headOffset = rotateY({ x: headGlideX, y: 0.072, z: 0.008 }, facingYaw + headSpotBias);
  const head = addVec3(neck, headOffset);

  const shoulderL = addVec3(chest, rotateYXZ({ x: -shoulderW, y: 0.008, z: 0 }, chestPitch, chestYaw, chestRoll));
  const shoulderR = addVec3(chest, rotateYXZ({ x: shoulderW, y: 0.008, z: 0 }, chestPitch, chestYaw, chestRoll));

  // Natural Human Arm & Wrist Phrasing: Grounded Waist/Hip/Mid-Chest Heights (NO perpetual arms-up!)
  // 16 distinct deterministic Asian & Global motifs + complementary Boy vs Girl styling
  const a = move.armId % 8;
  const motif = ((f % 2) * 8 + a) % 16;
  const elbowLag = isSpinningNow ? 0 : (isGirl ? 0.28 : 0.14);
  const wristLag = isSpinningNow ? 0 : (isGirl ? 0.52 : 0.30);
  const elbowWaveA = justDanceAttackHold(beatW - elbowLag, move.sharpness * 0.85);
  const wristWaveA = justDanceAttackHold(beatW - wristLag, move.sharpness * 0.78);
  const elbowWaveB = justDanceAttackHold(halfBeatW - elbowLag, move.sharpness * 0.85) * mirrorSign;
  const wristWaveB = justDanceAttackHold(halfBeatW - wristLag, move.sharpness * 0.78) * mirrorSign;
  const cycWaveE = justDanceAttackHold(cyc - elbowLag, 0.45);
  const cycWaveW = justDanceAttackHold(cyc - wristLag, 0.42);
  const spread = move.armSpread * (isGirl ? 1.06 : 1.0);

  let localEL: Vec3 = { x: -0.14, y: -0.12, z: 0.05 };
  let localWL: Vec3 = { x: -0.16, y: -0.15, z: 0.12 };
  let localER: Vec3 = { x: 0.14, y: -0.12, z: 0.05 };
  let localWR: Vec3 = { x: 0.16, y: -0.15, z: 0.12 };

  let wristPitchL = Math.sin(cyc - wristLag) * 0.24;
  let wristYawL = -0.08;
  let wristRollL = Math.cos(cyc - wristLag) * 0.30;
  let wristPitchR = Math.sin(cyc - wristLag + 0.4) * 0.24;
  let wristYawR = 0.08;
  let wristRollR = -Math.cos(cyc - wristLag + 0.4) * 0.30;
  let fingerPoseL: DanceFingerPose = 'relaxed';
  let fingerPoseR: DanceFingerPose = 'relaxed';

  if (isSad && move.style !== 'hiphop') {
    // 8 Deeply Expressive Sad-Song / Viraha Phrases anchored softly around waist, heart, and hips
    const subSad = motif % 8;
    const sigh = 0.5 + 0.5 * cycWaveW;
    if (subSad === 0) {
      // Quiet heart-touch + other arm gently relaxed forward near waist/hip
      if (isGirl) {
        localEL = { x: -0.10, y: -0.11, z: 0.11 };
        localWL = { x: 0.01, y: -0.06, z: 0.19 };
        localER = { x: 0.10, y: -0.14, z: 0.05 };
        localWR = { x: 0.09, y: -0.21 + sigh * 0.04, z: 0.15 };
        wristPitchL = 0.22;
        wristRollL = 0.42;
        wristPitchR = -0.12;
        fingerPoseL = 'heart_tender';
        fingerPoseR = 'ballad_reach';
      } else {
        localER = { x: 0.10, y: -0.11, z: 0.11 };
        localWR = { x: 0.0, y: -0.05, z: 0.19 };
        localEL = { x: -0.10, y: -0.14, z: 0.05 };
        localWL = { x: -0.09, y: -0.21 + sigh * 0.04, z: 0.15 };
        wristPitchR = 0.22;
        wristRollR = -0.42;
        wristPitchL = -0.12;
        fingerPoseR = 'heart_tender';
        fingerPoseL = 'relaxed';
      }
    } else if (subSad === 1) {
      // Slow tender breath release from lower chest down to open low palms
      localEL = { x: -0.10 - sigh * 0.05, y: -0.10 + sigh * 0.03, z: 0.11 };
      localWL = { x: -0.07 - sigh * 0.12, y: -0.13 + sigh * 0.07, z: 0.19 };
      localER = { x: 0.10 + sigh * 0.05, y: -0.10 + sigh * 0.03, z: 0.11 };
      localWR = { x: 0.07 + sigh * 0.12, y: -0.13 + sigh * 0.07, z: 0.19 };
      wristPitchL = -0.18 + sigh * 0.36;
      wristPitchR = -0.18 + sigh * 0.36;
      wristRollL = 0.35 - sigh * 0.55;
      wristRollR = -0.35 + sigh * 0.55;
      fingerPoseL = sigh > 0.55 ? 'ballad_reach' : 'heart_tender';
      fingerPoseR = sigh > 0.55 ? 'ballad_reach' : 'heart_tender';
    } else if (subSad === 2) {
      // Soft cheek/temple sorrow brush (Girl) or yearning chest-level reach (Boy) + relaxed low opposite hand
      if (isGirl) {
        localEL = { x: -0.11, y: -0.02 - sigh * 0.05, z: 0.10 };
        localWL = { x: -0.05 - sigh * 0.07, y: 0.08 - sigh * 0.10, z: 0.16 };
        localER = { x: 0.10, y: -0.15, z: 0.05 };
        localWR = { x: 0.10, y: -0.22 + wristWaveB * 0.04, z: 0.14 };
        fingerPoseL = 'lotus';
        fingerPoseR = 'relaxed';
      } else {
        localEL = { x: -0.10, y: -0.14, z: 0.05 };
        localWL = { x: -0.09, y: -0.22, z: 0.15 };
        localER = { x: 0.12, y: -0.09 + sigh * 0.06, z: 0.12 };
        localWR = { x: 0.14, y: -0.04 + sigh * 0.08, z: 0.22 };
        fingerPoseL = 'relaxed';
        fingerPoseR = 'ballad_reach';
      }
    } else if (subSad === 3) {
      // Asymmetric low side-lunge extension: one arm low by waist, other gentle forward plea at chest height
      localEL = { x: -0.11, y: -0.15, z: 0.05 };
      localWL = { x: -0.10, y: -0.22 + Math.max(0, -cycWaveW) * 0.04, z: 0.14 };
      localER = { x: 0.12 + Math.max(0, cycWaveE) * 0.04, y: -0.07 + cycWaveE * 0.06, z: 0.12 };
      localWR = { x: 0.17, y: -0.02 + cycWaveW * 0.07, z: 0.20 };
      wristPitchL = 0.16;
      wristPitchR = -0.26 + cycWaveW * 0.18;
      fingerPoseL = 'relaxed';
      fingerPoseR = 'ballad_reach';
    } else if (subSad === 4) {
      // Soft self-consoling draw inward toward midriff
      const draw = 0.5 - 0.5 * Math.cos(cyc - wristLag);
      localEL = { x: -0.13 + draw * 0.04, y: -0.11 + draw * 0.03, z: 0.09 + draw * 0.05 };
      localWL = { x: -0.16 + draw * 0.12, y: -0.13 + draw * 0.05, z: 0.15 + draw * 0.08 };
      localER = { x: 0.13 - draw * 0.04, y: -0.11 + draw * 0.03, z: 0.09 + draw * 0.05 };
      localWR = { x: 0.16 - draw * 0.12, y: -0.13 + draw * 0.05, z: 0.15 + draw * 0.08 };
      wristPitchL = -0.22 + draw * 0.40;
      wristPitchR = -0.22 + draw * 0.40;
      fingerPoseL = draw > 0.6 ? 'heart_tender' : 'ballad_reach';
      fingerPoseR = draw > 0.6 ? 'heart_tender' : 'ballad_reach';
    } else if (subSad === 5) {
      // One hand resting softly by waist/belt, other gentle heart-level yearning wave
      localEL = { x: -0.10, y: -0.15, z: 0.05 };
      localWL = { x: -0.07, y: -0.20, z: 0.15 };
      localER = { x: 0.11, y: -0.08 + sigh * 0.05, z: 0.14 };
      localWR = { x: 0.14, y: -0.04 + sigh * 0.07, z: 0.23 };
      wristPitchR = -0.24 + Math.sin(cyc - wristLag) * 0.20;
      fingerPoseL = 'heart_tender';
      fingerPoseR = 'lotus';
    } else if (subSad === 6) {
      // Opposing lyrical low-to-chest tide sway
      const swing = cycWaveW;
      localEL = { x: -0.12, y: -0.09 + swing * 0.07, z: 0.09 };
      localWL = { x: -0.15, y: -0.08 + swing * 0.09, z: 0.17 };
      localER = { x: 0.12, y: -0.09 - swing * 0.07, z: 0.09 };
      localWR = { x: 0.15, y: -0.08 - swing * 0.09, z: 0.17 };
      wristPitchL = -0.30 * swing;
      wristPitchR = 0.30 * swing;
      fingerPoseL = 'ballad_reach';
      fingerPoseR = 'ballad_reach';
    } else {
      // Settled weeping-willow solace beside hips
      localEL = { x: -0.11 - sigh * 0.03, y: -0.13 + sigh * 0.05, z: 0.07 };
      localWL = { x: -0.14 - sigh * 0.04, y: -0.18 + sigh * 0.07, z: 0.15 };
      localER = { x: 0.11 + sigh * 0.03, y: -0.13 + sigh * 0.05, z: 0.07 };
      localWR = { x: 0.14 + sigh * 0.04, y: -0.18 + sigh * 0.07, z: 0.15 };
      fingerPoseL = 'open_flare';
      fingerPoseR = 'open_flare';
    }
  } else if (move.style === 'indian' || culturalRegion === 'indian') {
    // 16 Rich South Asian Motifs (Bengali/Rabindra, Bollywood Thumka, Punjabi Bhangra/Giddha, Garba, Kathak, Sufi)
    const openE = 0.5 + 0.5 * cycWaveE;
    const openW = 0.5 + 0.5 * cycWaveW;
    if (motif === 0) {
      // Mid-chest Anjali / lyrical opening down to gentle waist frame
      localEL = { x: -0.12 - openE * 0.07, y: -0.10 + openE * 0.06, z: 0.11 };
      localWL = { x: -0.08 - openW * 0.12, y: -0.06 + openW * 0.09, z: 0.18 };
      localER = { x: 0.12 + openE * 0.07, y: -0.10 + openE * 0.06, z: 0.11 };
      localWR = { x: 0.08 + openW * 0.12, y: -0.06 + openW * 0.09, z: 0.18 };
      wristPitchL = -0.28 + openW * 0.45;
      wristPitchR = -0.28 + openW * 0.45;
      wristRollL = Math.sin(cyc - wristLag) * 0.55;
      wristRollR = -Math.sin(cyc - wristLag) * 0.55;
      fingerPoseL = isGirl ? 'lotus' : 'open_flare';
      fingerPoseR = isGirl ? 'lotus' : 'open_flare';
    } else if (motif === 1 || motif === 11) {
      // Punjabi Bhangra / Giddha: Boy pumps shoulders & lively chest-level forearms; Girl waist-to-shoulder giddha!
      const pump = Math.abs(justDanceAttackHold(beatW - elbowLag, 0.72));
      const twistW = Math.sin(beatW - wristLag) * 0.032;
      if (isGirl) {
        const clap = Math.pow(Math.max(0, Math.sin(beatW - wristLag)), 2);
        localEL = { x: -0.14 - (1 - clap) * 0.04, y: -0.06 + pump * 0.05, z: 0.10 };
        localWL = { x: -0.08 - (1 - clap) * 0.10, y: 0.01 + clap * 0.07, z: 0.18 };
        localER = { x: 0.14 + (1 - clap) * 0.04, y: -0.06 + pump * 0.05, z: 0.10 };
        localWR = { x: 0.08 + (1 - clap) * 0.10, y: 0.01 + clap * 0.07, z: 0.18 };
        fingerPoseL = 'open_flare';
        fingerPoseR = 'open_flare';
      } else {
        const altPump = Math.sin(halfBeatW - wristLag);
        localEL = { x: -0.16, y: -0.03 + pump * 0.06 + altPump * 0.03, z: 0.07 };
        localWL = { x: -0.18 + twistW, y: 0.07 + pump * 0.08 + altPump * 0.04, z: 0.12 };
        localER = { x: 0.16, y: -0.03 + pump * 0.06 - altPump * 0.03, z: 0.07 };
        localWR = { x: 0.18 - twistW, y: 0.07 + pump * 0.08 - altPump * 0.04, z: 0.12 };
        wristRollL = Math.cos(beatW - wristLag) * 0.80;
        wristRollR = -Math.cos(beatW - wristLag) * 0.80;
        fingerPoseL = 'open_flare';
        fingerPoseR = 'open_flare';
      }
    } else if (motif === 2 || motif === 8) {
      // Bollywood Thumka "Komore Haat": Girl rests left hand gracefully at waist/hip while right hand flourishes;
      // Boy puts one hand relaxed low by pocket/hip & leads gently at chest height!
      if (isGirl) {
        if (mirrorSign > 0) {
          localEL = { x: -0.11, y: -0.12, z: 0.05 };
          localWL = { x: -0.07, y: -0.18, z: 0.11 };
          localER = { x: 0.11, y: -0.06 + elbowWaveA * 0.05, z: 0.11 };
          localWR = { x: 0.16, y: 0.01 + wristWaveA * 0.07, z: 0.18 };
        } else {
          localER = { x: 0.11, y: -0.12, z: 0.05 };
          localWR = { x: 0.07, y: -0.18, z: 0.11 };
          localEL = { x: -0.11, y: -0.06 + elbowWaveA * 0.05, z: 0.11 };
          localWL = { x: -0.16, y: 0.01 + wristWaveA * 0.07, z: 0.18 };
        }
        fingerPoseL = 'mudra';
        fingerPoseR = 'lotus';
      } else {
        localEL = { x: -0.10, y: -0.15, z: 0.04 };
        localWL = { x: -0.08, y: -0.22, z: 0.13 };
        localER = { x: 0.12, y: -0.07 + elbowWaveA * 0.05, z: 0.12 };
        localWR = { x: 0.15, y: -0.02 + wristWaveA * 0.06, z: 0.19 };
        fingerPoseL = 'relaxed';
        fingerPoseR = 'open_flare';
      }
    } else if (motif === 3 || motif === 12) {
      // South Asian Hero/Heroine asymmetric waist-to-chest invitation (Boy proud pocket/hip swagger + lead)
      if (isGirl) {
        localEL = { x: -0.11, y: -0.13, z: 0.06 };
        localWL = { x: -0.09, y: -0.18 + openW * 0.05, z: 0.15 };
        localER = { x: 0.12, y: -0.06 + elbowWaveB * 0.06, z: 0.11 };
        localWR = { x: 0.18, y: 0.01 + wristWaveB * 0.08, z: 0.18 };
        fingerPoseL = 'lotus';
        fingerPoseR = 'open_flare';
      } else {
        localEL = { x: -0.10, y: -0.15, z: 0.02 };
        localWL = { x: -0.08, y: -0.22, z: 0.10 };
        localER = { x: 0.12, y: -0.08 + elbowWaveA * 0.05, z: 0.12 };
        localWR = { x: 0.17, y: -0.03 + wristWaveA * 0.07, z: 0.20 };
        fingerPoseL = 'relaxed';
        fingerPoseR = 'ballad_reach';
      }
    } else if (motif === 4 || motif === 10) {
      // Garba & Dandiya mid-height criss-cross circular clap around navel/chest (NOT above head!)
      const sweep = cyc - elbowLag;
      const clap = Math.pow(Math.max(0, Math.sin(beatW - wristLag)), 2);
      localEL = { x: -0.14 - (1 - clap) * 0.05, y: -0.08 + Math.sin(sweep) * 0.04, z: 0.11 };
      localWL = { x: -0.07 - (1 - clap) * 0.12, y: -0.04 + clap * 0.06, z: 0.19 };
      localER = { x: 0.14 + (1 - clap) * 0.05, y: -0.08 + Math.sin(sweep) * 0.04, z: 0.11 };
      localWR = { x: 0.07 + (1 - clap) * 0.12, y: -0.04 + clap * 0.06, z: 0.19 };
      wristPitchL = -0.20 + clap * 0.36;
      wristPitchR = -0.20 + clap * 0.36;
      fingerPoseL = 'open_flare';
      fingerPoseR = 'open_flare';
    } else if (motif === 5 || motif === 13) {
      // Bengali / Rabindra / Sufi poetic heart-touch & low waist breeze
      const pulse = Math.sin(cyc) * 0.032;
      localEL = { x: -0.12, y: -0.10, z: 0.12 };
      localWL = { x: -0.01, y: -0.07, z: 0.19 };
      localER = { x: 0.14, y: -0.09 + pulse, z: 0.12 };
      localWR = { x: 0.20, y: -0.06 + pulse * 1.4, z: 0.20 };
      wristPitchL = 0.20;
      wristPitchR = -0.24;
      fingerPoseL = 'heart_tender';
      fingerPoseR = isGirl ? 'lotus' : 'ballad_reach';
    } else if (motif === 6 || motif === 14) {
      // Sari/Dupatta low-to-waist sway (Girl) & Dhol chest bounce (Boy)
      if (isGirl) {
        const alt = justDanceAttackHold(halfBeatW - elbowLag, 0.58) * mirrorSign;
        localEL = { x: -0.16, y: -0.10 + alt * 0.04, z: 0.08 };
        localWL = { x: -0.21, y: -0.12 - alt * 0.06, z: 0.15 };
        localER = { x: 0.16, y: -0.06 - alt * 0.04, z: 0.09 };
        localWR = { x: 0.20, y: -0.04 + alt * 0.06, z: 0.16 };
        fingerPoseL = 'mudra';
        fingerPoseR = 'lotus';
      } else {
        const dhol = Math.abs(justDanceAttackHold(beatW - wristLag, 0.65));
        localEL = { x: -0.14, y: -0.09 + dhol * 0.04, z: 0.10 };
        localWL = { x: -0.14, y: -0.08 + dhol * 0.06, z: 0.19 };
        localER = { x: 0.14, y: -0.09 + dhol * 0.04, z: 0.10 };
        localWR = { x: 0.14, y: -0.08 + dhol * 0.06, z: 0.19 };
        fingerPoseL = 'groove_curl';
        fingerPoseR = 'groove_curl';
      }
    } else if (motif === 7) {
      // Coy Bengali chin/cheek glance (Girl) + warm chest-level romantic response (Boy)
      if (isGirl) {
        const coy = 0.5 + 0.5 * Math.sin(cyc - wristLag);
        localEL = { x: -0.13, y: -0.13, z: 0.05 };
        localWL = { x: -0.11, y: -0.18, z: 0.12 };
        localER = { x: 0.13, y: -0.03 + coy * 0.04, z: 0.12 };
        localWR = { x: 0.06, y: 0.04 + coy * 0.05, z: 0.16 };
        fingerPoseL = 'lotus';
        fingerPoseR = 'mudra';
      } else {
        localEL = { x: -0.14, y: -0.11 + elbowWaveB * 0.04, z: 0.10 };
        localWL = { x: -0.16, y: -0.08 + wristWaveB * 0.05, z: 0.18 };
        localER = { x: 0.14, y: -0.11 - elbowWaveB * 0.04, z: 0.10 };
        localWR = { x: 0.16, y: -0.08 - wristWaveB * 0.05, z: 0.18 };
        fingerPoseL = 'open_flare';
        fingerPoseR = 'open_flare';
      }
    } else if (motif === 9) {
      // Kathak crisp mid-torso wrist chakkar turns
      const alt = justDanceAttackHold(halfBeatW - elbowLag, 0.62) * mirrorSign;
      localEL = { x: -0.15, y: -0.07 + alt * 0.05, z: 0.10 };
      localWL = { x: -0.17, y: -0.04 - alt * 0.06, z: 0.18 };
      localER = { x: 0.15, y: -0.07 - alt * 0.05, z: 0.10 };
      localWR = { x: 0.17, y: -0.04 + alt * 0.06, z: 0.18 };
      wristRollL = Math.sin(beatW - wristLag) * 0.72;
      wristRollR = -Math.sin(beatW - wristLag) * 0.72;
      fingerPoseL = 'mudra';
      fingerPoseR = 'mudra';
    } else {
      // Relaxed grounded promenade sway around hips & waist
      const sway = cycWaveW * 0.05;
      localEL = { x: -0.14, y: -0.13 + sway * 0.5, z: 0.06 };
      localWL = { x: -0.18, y: -0.18 + sway, z: 0.13 };
      localER = { x: 0.14, y: -0.13 - sway * 0.5, z: 0.06 };
      localWR = { x: 0.18, y: -0.18 - sway, z: 0.13 };
      fingerPoseL = 'open_flare';
      fingerPoseR = 'open_flare';
    }
  } else if (culturalRegion === 'pan_asian' && move.style === 'freestyle') {
    // Pan-Asian K-Pop / C-Pop: crisp shoulder-chest isolations & low-to-mid silk ribbons
    const subAsian = motif % 6;
    const ribbon = Math.sin(cyc - wristLag);
    if (subAsian === 0) {
      localEL = { x: -0.14, y: -0.07 + elbowWaveB * 0.06, z: 0.10 };
      localWL = { x: -0.19, y: -0.04 + wristWaveB * 0.08, z: 0.18 };
      localER = { x: 0.14, y: -0.11 - elbowWaveB * 0.05, z: 0.10 };
      localWR = { x: 0.19, y: -0.10 - wristWaveB * 0.06, z: 0.18 };
      wristPitchL = -0.35 * ribbon;
      wristPitchR = 0.35 * ribbon;
      fingerPoseL = 'lotus';
      fingerPoseR = 'open_flare';
    } else if (subAsian === 1) {
      // K-Pop crisp asymmetric idol hit + low pocket arm
      const snap = justDanceAttackHold(beatW - wristLag, 0.82) * mirrorSign;
      localEL = { x: -0.14, y: -0.13, z: 0.05 };
      localWL = { x: -0.13 + snap * 0.03, y: -0.19, z: 0.11 };
      localER = { x: 0.15, y: -0.05 + elbowWaveA * 0.05, z: 0.12 };
      localWR = { x: 0.16, y: -0.01 + wristWaveA * 0.06, z: 0.20 };
      wristPitchR = -snap * 0.38;
      fingerPoseL = 'groove_curl';
      fingerPoseR = 'point';
    } else if (subAsian === 2) {
      // C-Pop smooth mid-waist infinity ribbon
      localEL = { x: -0.15, y: -0.08 + Math.sin(cyc - elbowLag) * 0.06, z: 0.09 };
      localWL = { x: -0.21, y: -0.08 + Math.sin(cyc - wristLag) * 0.09, z: 0.16 + Math.cos(cyc - wristLag) * 0.04 };
      localER = { x: 0.15, y: -0.08 - Math.sin(cyc - elbowLag) * 0.06, z: 0.09 };
      localWR = { x: 0.21, y: -0.08 - Math.sin(cyc - wristLag) * 0.09, z: 0.16 - Math.cos(cyc - wristLag) * 0.04 };
      fingerPoseL = 'ballad_reach';
      fingerPoseR = 'ballad_reach';
    } else if (subAsian === 3) {
      // Idol chest-pop lock + waist frame
      const pop = Math.abs(justDanceAttackHold(beatW - elbowLag, 0.78));
      localEL = { x: -0.14, y: -0.10 + pop * 0.05, z: 0.11 };
      localWL = { x: -0.09, y: -0.08 + pop * 0.06, z: 0.19 };
      localER = { x: 0.14, y: -0.10 + pop * 0.05, z: 0.11 };
      localWR = { x: 0.09, y: -0.08 + pop * 0.06, z: 0.19 };
      fingerPoseL = 'groove_curl';
      fingerPoseR = 'point';
    } else if (subAsian === 4) {
      // Relaxed J-Pop / K-Pop side pocket sway
      localEL = { x: -0.14, y: -0.12 + elbowWaveB * 0.05, z: 0.06 };
      localWL = { x: -0.17, y: -0.17 + wristWaveB * 0.07, z: 0.13 };
      localER = { x: 0.14, y: -0.12 - elbowWaveB * 0.05, z: 0.06 };
      localWR = { x: 0.17, y: -0.17 - wristWaveB * 0.07, z: 0.13 };
      fingerPoseL = 'open_flare';
      fingerPoseR = 'open_flare';
    } else {
      // Crisp alternating shoulder-wrist tap at mid-chest
      localEL = { x: -0.13, y: -0.06 + elbowWaveB * 0.05, z: 0.12 };
      localWL = { x: -0.06, y: -0.01 + wristWaveB * 0.06, z: 0.19 };
      localER = { x: 0.13, y: -0.06 - elbowWaveB * 0.05, z: 0.12 };
      localWR = { x: 0.06, y: -0.01 - wristWaveB * 0.06, z: 0.19 };
      fingerPoseL = 'point';
      fingerPoseR = 'groove_curl';
    }
  } else {
    // 12 Global / Classic / Hip-Hop / Afro / Latin motifs — grounded around hips, waist & chest!
    const subGlobal = motif % 12;
    if (subGlobal === 0) {
      if (move.style === 'classic') {
        const side = role === 'boy' ? 1 : -1;
        localEL = { x: -0.15, y: -0.07 + elbowWaveB * 0.04, z: 0.11 };
        localWL = { x: -0.15 + side * 0.04, y: -0.02 + wristWaveA * 0.04, z: 0.18 };
        localER = { x: 0.15, y: -0.07 - elbowWaveB * 0.04, z: 0.11 };
        localWR = { x: 0.15 + side * 0.04, y: -0.02 - wristWaveA * 0.04, z: 0.18 };
        fingerPoseL = 'open_flare';
        fingerPoseR = 'open_flare';
      } else {
        // Natural relaxed R&B two-step bounce (mid-waist/hip)
        localEL = { x: -0.13, y: -0.11 + elbowWaveA * 0.045, z: 0.09 };
        localWL = { x: -0.11, y: -0.14 - wristWaveA * 0.05, z: 0.18 };
        localER = { x: 0.13, y: -0.11 + elbowWaveA * 0.045, z: 0.09 };
        localWR = { x: 0.11, y: -0.14 - wristWaveA * 0.05, z: 0.18 };
        fingerPoseL = 'groove_curl';
        fingerPoseR = 'groove_curl';
      }
    } else if (subGlobal === 1 || subGlobal === 7) {
      // Alternating Salsa/Afro hip-level groove
      const altE = justDanceAttackHold(halfBeatW - elbowLag, 0.58) * mirrorSign;
      const altW = justDanceAttackHold(halfBeatW - wristLag, 0.55) * mirrorSign;
      localEL = { x: -0.12 - spread * 0.12, y: -0.09 + altE * 0.06, z: 0.08 };
      localWL = { x: -0.12 - spread * 0.14, y: -0.10 + altW * 0.08, z: 0.15 };
      localER = { x: 0.12 + spread * 0.12, y: -0.09 - altE * 0.06, z: 0.08 };
      localWR = { x: 0.12 + spread * 0.14, y: -0.10 - altW * 0.08, z: 0.15 };
      wristPitchL = altW * 0.32;
      wristPitchR = -altW * 0.32;
      fingerPoseL = move.style === 'hiphop' ? 'groove_curl' : 'open_flare';
      fingerPoseR = move.style === 'hiphop' ? 'groove_curl' : 'open_flare';
    } else if (subGlobal === 2 || subGlobal === 8) {
      // Hip-hop pocket hang on one side + chest-level rhythmic groove on other
      const pumpE = Math.abs(justDanceAttackHold(beatW - elbowLag, 0.66));
      const pumpW = Math.abs(justDanceAttackHold(beatW - wristLag, 0.62));
      if (isGirl) {
        localEL = { x: -0.10, y: -0.14, z: 0.06 };
        localWL = { x: -0.09, y: -0.20, z: 0.15 };
        localER = { x: 0.12, y: -0.09 + pumpE * 0.05, z: 0.11 };
        localWR = { x: 0.14, y: -0.03 + pumpW * 0.07, z: 0.18 };
      } else {
        localER = { x: 0.10, y: -0.15, z: 0.05 };
        localWR = { x: 0.09, y: -0.22, z: 0.14 };
        localEL = { x: -0.12, y: -0.09 + pumpE * 0.05, z: 0.11 };
        localWL = { x: -0.14, y: -0.03 + pumpW * 0.07, z: 0.18 };
      }
      fingerPoseL = move.style === 'hiphop' ? 'point' : 'open_flare';
      fingerPoseR = move.style === 'hiphop' ? 'groove_curl' : 'open_flare';
    } else if (subGlobal === 3 || subGlobal === 9) {
      // Casual one-hand hip rest + expressive chest extension
      if (mirrorSign > 0) {
        localEL = { x: -0.10, y: -0.15, z: 0.06 };
        localWL = { x: -0.08, y: -0.21, z: 0.15 };
        localER = { x: 0.11, y: -0.08 + elbowWaveA * 0.06, z: 0.12 };
        localWR = { x: 0.17, y: -0.03 + wristWaveA * 0.07, z: 0.19 };
      } else {
        localER = { x: 0.10, y: -0.15, z: 0.06 };
        localWR = { x: 0.08, y: -0.21, z: 0.15 };
        localEL = { x: -0.11, y: -0.08 + elbowWaveA * 0.06, z: 0.12 };
        localWL = { x: -0.17, y: -0.03 + wristWaveA * 0.07, z: 0.19 };
      }
      wristPitchL = 0.20;
      wristPitchR = -0.30 + wristWaveA * 0.24;
      fingerPoseL = 'relaxed';
      fingerPoseR = 'ballad_reach';
    } else if (subGlobal === 4 || subGlobal === 10) {
      // Smooth Latin/Afro circular rib-and-arm figure-eight at navel height
      const phE = (cyc - elbowLag) * mirrorSign;
      const phW = (cyc - wristLag) * mirrorSign;
      localEL = { x: -0.14, y: -0.09 + Math.sin(phE) * 0.06, z: 0.10 + Math.cos(phE) * 0.04 };
      localWL = { x: -0.20, y: -0.08 + Math.sin(phW - 0.4) * 0.09, z: 0.15 + Math.cos(phW - 0.4) * 0.06 };
      localER = { x: 0.14, y: -0.09 + Math.sin(phE + Math.PI) * 0.06, z: 0.10 + Math.cos(phE + Math.PI) * 0.04 };
      localWR = { x: 0.20, y: -0.08 + Math.sin(phW + Math.PI - 0.4) * 0.09, z: 0.15 + Math.cos(phW + Math.PI - 0.4) * 0.06 };
      wristPitchL = Math.cos(phW) * 0.38;
      wristPitchR = -Math.cos(phW) * 0.38;
      fingerPoseL = 'open_flare';
      fingerPoseR = 'open_flare';
    } else if (subGlobal === 5) {
      // Mid-chest celebratory clap & groove release
      const clap = Math.pow(0.5 + 0.5 * Math.sin(beatW - wristLag), 2);
      localEL = { x: -0.13 - (1 - clap) * 0.04, y: -0.09, z: 0.11 };
      localWL = { x: -0.07 - (1 - clap) * 0.11, y: -0.04 + clap * 0.05, z: 0.19 };
      localER = { x: 0.13 + (1 - clap) * 0.04, y: -0.09, z: 0.11 };
      localWR = { x: 0.07 + (1 - clap) * 0.11, y: -0.04 + clap * 0.05, z: 0.19 };
      wristPitchL = -0.22 + clap * 0.36;
      wristPitchR = -0.22 + clap * 0.36;
      fingerPoseL = 'open_flare';
      fingerPoseR = 'open_flare';
    } else {
      // Relaxed street steer & casual glide beside waist
      const steerE = justDanceAttackHold(halfBeatW - elbowLag, 0.56) * mirrorSign;
      const steerW = justDanceAttackHold(halfBeatW - wristLag, 0.52) * mirrorSign;
      localEL = { x: -0.13 + steerE * 0.04, y: -0.10 + steerE * 0.04, z: 0.10 };
      localWL = { x: -0.12 + steerW * 0.06, y: -0.09 + steerW * 0.06, z: 0.19 };
      localER = { x: 0.13 + steerE * 0.04, y: -0.10 - steerE * 0.04, z: 0.10 };
      localWR = { x: 0.12 + steerW * 0.06, y: -0.09 - steerW * 0.06, z: 0.19 };
      wristPitchL = steerW * 0.24;
      wristPitchR = -steerW * 0.24;
      fingerPoseL = 'groove_curl';
      fingerPoseR = 'groove_curl';
    }
  }

  // Dynamic beat-modulated Finger Pose & expressive Wrist Follow-Through so hands NEVER stay frozen in 1 shape!
  const beatSub = ((beatFloat % 4) + 4) % 4;
  const dynamicIndianPose: DanceFingerPose =
    beatSub < 1.3 ? 'lotus' : beatSub < 2.7 ? 'mudra' : 'open_flare';
  const dynamicBalladPose: DanceFingerPose =
    beatSub < 1.8 ? 'ballad_reach' : beatSub < 3.0 ? 'heart_tender' : 'open_flare';
  const dynamicGroovePose: DanceFingerPose =
    beatSub < 1.0 ? 'groove_curl' : beatSub < 2.2 ? 'open_flare' : beatSub < 3.2 ? 'point' : 'groove_curl';

  if (fingerPoseL === 'lotus' && fingerPoseR === 'lotus' && move.style === 'indian') {
    fingerPoseL = dynamicIndianPose;
    fingerPoseR = beatSub > 2.2 ? 'lotus' : dynamicIndianPose;
  } else if (fingerPoseL === 'open_flare' && fingerPoseR === 'open_flare') {
    fingerPoseL = move.style === 'indian' ? dynamicIndianPose : move.style === 'hiphop' ? dynamicGroovePose : dynamicBalladPose;
    fingerPoseR = move.style === 'indian' ? 'open_flare' : dynamicBalladPose;
  } else if (fingerPoseL === 'groove_curl' && fingerPoseR === 'groove_curl') {
    fingerPoseL = dynamicGroovePose;
    fingerPoseR = beatSub < 1.6 ? 'point' : dynamicGroovePose;
  }

  // Keep spin arms gracefully framed at natural waist-chest height so turns flow effortlessly
  localWL.y += phraseFlourish * 0.010;
  localWR.y -= phraseFlourish * 0.010;

  const rawElbowL = addVec3(shoulderL, rotateY(localEL, chestYaw));
  const rawWristL = addVec3(shoulderL, rotateY(localWL, chestYaw));
  const rawElbowR = addVec3(shoulderR, rotateY(localER, chestYaw));
  const rawWristR = addVec3(shoulderR, rotateY(localWR, chestYaw));

  const clampedL = clampArmRig(shoulderL, rawElbowL, rawWristL, head, {
    pelvis,
    waistMid,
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
    waistMid,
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
    waistMid,
    chest,
    neck,
    head,
    headTilt:
      justDanceAttackHold(halfBeatW - 0.22, 0.45) * (isGirl ? 0.074 : 0.048) * mirrorSign +
      (isSad ? (isGirl ? 0.042 : -0.032) : 0),
    headNod:
      justDanceAttackHold(beatW - 0.35, 0.38) * move.headAccent * (isLyricalPhrase ? 0.46 : 0.62) +
      (isSad ? 0.065 + 0.030 * Math.sin(cyc * 0.5) : 0),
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
    footYawL: Math.abs(move.turnCount) > 0.1 && !isSad ? facingYaw : 0.05,
    footYawR: Math.abs(move.turnCount) > 0.1 && !isSad ? facingYaw : -0.05,
    wristPitchL,
    wristYawL,
    wristRollL,
    wristPitchR,
    wristYawR,
    wristRollR,
    handMudra: isSad ? (a % 2 === 0 ? 'open_flare' : 'mudra') : move.handMudra,
    fingerPoseL,
    fingerPoseR,
    emotion,
    smileIntensity: isSad ? 0.12 : emotion === 'romantic' ? 0.88 : isJoyful ? 0.92 : 0.72,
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
    waistMid: rotPt(pose.waistMid),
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
    waistMid: rotPt(pose.waistMid),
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
  curWrist: Vec3,
  facingYaw = 0
): { elbow: Vec3; wrist: Vec3 } {
  const L1 = 0.135;
  const L2 = 0.125;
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

  // Rotate elbow pole direction with character's actual facingYaw (tucked naturally downward/slightly back rather than flaring out!)
  const bendDir = rotateY({ x: poleSideX * 0.34, y: -0.78, z: -0.22 }, facingYaw);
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

  const activeStory: DanceStoryAction =
    storyAction ||
    (emotion === 'sad'
      ? 'sad_longing'
      : duetMode === 'partner_orbit'
        ? 'orbit_circle'
        : emotion === 'romantic'
          ? 'waist_embrace_sway'
          : 'celebration_sync');

  const isCloseEmbraceStory =
    activeStory === 'waist_embrace_sway' ||
    activeStory === 'shoulder_lean_sway' ||
    activeStory === 'sad_longing';
  const isIntimateHoldStory =
    isCloseEmbraceStory ||
    activeStory === 'both_hands_gaze' ||
    activeStory === 'hand_hold_sway' ||
    activeStory === 'shy_turn_pull_back' ||
    activeStory === 'heart_confession' ||
    activeStory === 'romantic_gaze';

  // Calibrated couple separation: close intimate holds stay genuinely close without popping away!
  const bPelvisW0 = toWorld(boy.pelvis, bOff);
  const gPelvisW0 = toWorld(girl.pelvis, gOff);
  const dxP = bPelvisW0.x - gPelvisW0.x;
  const dzP = bPelvisW0.z - gPelvisW0.z;
  const bodyDist = Math.hypot(dxP, dzP);
  const minBodyDist = isCloseEmbraceStory ? 0.365 : isIntimateHoldStory ? 0.435 : duetMode === 'sync' ? 0.50 : 0.52;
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
  const minFootGap = isCloseEmbraceStory ? 0.165 : 0.195;
  for (const bA of [boy.ankleL, boy.ankleR]) {
    for (const gA of [girl.ankleL, girl.ankleR]) {
      const bAW = toWorld(bA, bOff);
      const gAW = toWorld(gA, gOff);
      const fdx = bAW.x - gAW.x;
      const fdz = bAW.z - gAW.z;
      const fDist = Math.hypot(fdx, fdz);
      if (fDist < minFootGap) {
        const push = (minFootGap - fDist) * 0.5;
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

  const phraseFrac = ((beatFloat / 8) % 1 + 1) % 1;
  const holdBlend =
    Math.sin(Math.min(1, phraseFrac / 0.14) * Math.PI * 0.5) *
    Math.sin(Math.min(1, (1 - phraseFrac) / 0.14) * Math.PI * 0.5);

  const gIsLeft = gOff.x <= bOff.x;
  const gChestW = toWorld(girl.chest, gOff);
  const bChestW = toWorld(boy.chest, bOff);
  const gWaistW = toWorld(girl.waistMid, gOff);
  const bWaistW = toWorld(boy.waistMid, bOff);
  const waistMidY = (gWaistW.y + bWaistW.y) * 0.5;
  const gShInW = toWorld(gIsLeft ? girl.shoulderR : girl.shoulderL, gOff);
  const bShInW = toWorld(gIsLeft ? boy.shoulderL : boy.shoulderR, bOff);

  const midX = (gShInW.x + bShInW.x) * 0.5;
  const midZ = Math.max(gChestW.z, bChestW.z) + 0.18;

  // Arms allowed to clasp partner's waist/shoulder/hand without partner-push rebounding them away
  let skipGirlPartnerTorsoPushL = false;
  let skipGirlPartnerTorsoPushR = false;
  let skipBoyPartnerTorsoPushL = false;
  let skipBoyPartnerTorsoPushR = false;
  let skipAllPartnerHandSeparation = false;

  if (activeStory === 'waist_embrace_sway') {
    // True romantic husband-wife / GF-BF close waist hold + lovingly resting hand on partner's shoulder!
    const faceIn = 0.32 * holdBlend;
    girl = rotateUpperBodyAroundY(girl, gIsLeft ? faceIn : -faceIn);
    boy = rotateUpperBodyAroundY(boy, gIsLeft ? -faceIn : faceIn);
    const blend = 0.86 * holdBlend;
    const swayY = Math.sin(tSec * 2.4) * 0.018;

    // Boy's inner hand embraces Girl's outer-front waist flank softly; Girl's inner hand rests gently on Boy's near shoulder
    const gWaistHoldW: Vec3 = {
      x: gWaistW.x + (gIsLeft ? 0.042 : -0.042),
      y: gWaistW.y - 0.015 + swayY * 0.4,
      z: gWaistW.z - 0.045,
    };
    const bNearShoulderW: Vec3 = {
      x: bShInW.x + (gIsLeft ? -0.015 : 0.015),
      y: bShInW.y + 0.022 + swayY * 0.3,
      z: bShInW.z + 0.044,
    };
    // Outer hands clasp comfortably together forward at waist-chest height
    const outerClaspW: Vec3 = {
      x: (gWaistW.x + bWaistW.x) * 0.5 + (gIsLeft ? -0.04 : 0.04),
      y: waistMidY + 0.08 + swayY,
      z: Math.max(gChestW.z, bChestW.z) + 0.22,
    };

    if (gIsLeft) {
      const bWaistIK = solveArmIKTarget(boy.shoulderL, toLocal(gWaistHoldW, bOff), boy.head, -1, blend, boy.elbowL, boy.wristL, boy.facingYaw);
      const gShIK = solveArmIKTarget(girl.shoulderR, toLocal(bNearShoulderW, gOff), girl.head, 1, blend, girl.elbowR, girl.wristR, girl.facingYaw);
      const gOutIK = solveArmIKTarget(girl.shoulderL, toLocal(outerClaspW, gOff), girl.head, -1, blend * 0.9, girl.elbowL, girl.wristL, girl.facingYaw);
      const bOutIK = solveArmIKTarget(boy.shoulderR, toLocal(outerClaspW, bOff), boy.head, 1, blend * 0.9, boy.elbowR, boy.wristR, boy.facingYaw);
      boy = {
        ...boy,
        elbowL: bWaistIK.elbow,
        wristL: bWaistIK.wrist,
        fingerPoseL: 'heart_tender',
        elbowR: bOutIK.elbow,
        wristR: bOutIK.wrist,
        fingerPoseR: 'heart_tender',
        handMudra: 'open_flare',
      };
      girl = {
        ...girl,
        elbowR: gShIK.elbow,
        wristR: gShIK.wrist,
        fingerPoseR: 'heart_tender',
        elbowL: gOutIK.elbow,
        wristL: gOutIK.wrist,
        fingerPoseL: 'heart_tender',
        headTilt: girl.headTilt + 0.07 * holdBlend,
        handMudra: 'open_flare',
      };
      skipBoyPartnerTorsoPushL = true;
      skipGirlPartnerTorsoPushR = true;
    } else {
      const bWaistIK = solveArmIKTarget(boy.shoulderR, toLocal(gWaistHoldW, bOff), boy.head, 1, blend, boy.elbowR, boy.wristR, boy.facingYaw);
      const gShIK = solveArmIKTarget(girl.shoulderL, toLocal(bNearShoulderW, gOff), girl.head, -1, blend, girl.elbowL, girl.wristL, girl.facingYaw);
      const gOutIK = solveArmIKTarget(girl.shoulderR, toLocal(outerClaspW, gOff), girl.head, 1, blend * 0.9, girl.elbowR, girl.wristR, girl.facingYaw);
      const bOutIK = solveArmIKTarget(boy.shoulderL, toLocal(outerClaspW, bOff), boy.head, -1, blend * 0.9, boy.elbowL, boy.wristL, boy.facingYaw);
      boy = {
        ...boy,
        elbowR: bWaistIK.elbow,
        wristR: bWaistIK.wrist,
        fingerPoseR: 'heart_tender',
        elbowL: bOutIK.elbow,
        wristL: bOutIK.wrist,
        fingerPoseL: 'heart_tender',
        handMudra: 'open_flare',
      };
      girl = {
        ...girl,
        elbowL: gShIK.elbow,
        wristL: gShIK.wrist,
        fingerPoseL: 'heart_tender',
        elbowR: gOutIK.elbow,
        wristR: gOutIK.wrist,
        fingerPoseR: 'heart_tender',
        headTilt: girl.headTilt - 0.07 * holdBlend,
        handMudra: 'open_flare',
      };
      skipBoyPartnerTorsoPushR = true;
      skipGirlPartnerTorsoPushL = true;
    }
    skipAllPartnerHandSeparation = true;
  } else if (activeStory === 'both_hands_gaze') {
    // Loving couple turns inward eye-to-eye holding BOTH hands gently at waist-chest height
    const faceIn = 0.48 * holdBlend;
    girl = rotateUpperBodyAroundY(girl, gIsLeft ? faceIn : -faceIn);
    boy = rotateUpperBodyAroundY(boy, gIsLeft ? -faceIn : faceIn);
    const blend = 0.85 * holdBlend;
    const swayY = Math.sin(tSec * 2.5) * 0.022;
    const frontClaspW: Vec3 = {
      x: (gWaistW.x + bWaistW.x) * 0.5,
      y: waistMidY + 0.08 + swayY,
      z: (gChestW.z + bChestW.z) * 0.5 + 0.16,
    };
    const sideClaspW: Vec3 = {
      x: (gWaistW.x + bWaistW.x) * 0.5 + (gIsLeft ? -0.055 : 0.055),
      y: waistMidY + 0.07 - swayY * 0.8,
      z: (gChestW.z + bChestW.z) * 0.5 + 0.05,
    };
    const gL = solveArmIKTarget(girl.shoulderL, toLocal(gIsLeft ? sideClaspW : frontClaspW, gOff), girl.head, -1, blend, girl.elbowL, girl.wristL, girl.facingYaw);
    const gR = solveArmIKTarget(girl.shoulderR, toLocal(gIsLeft ? frontClaspW : sideClaspW, gOff), girl.head, 1, blend, girl.elbowR, girl.wristR, girl.facingYaw);
    const bL = solveArmIKTarget(boy.shoulderL, toLocal(gIsLeft ? frontClaspW : sideClaspW, bOff), boy.head, -1, blend, boy.elbowL, boy.wristL, boy.facingYaw);
    const bR = solveArmIKTarget(boy.shoulderR, toLocal(gIsLeft ? sideClaspW : frontClaspW, bOff), boy.head, 1, blend, boy.elbowR, boy.wristR, boy.facingYaw);
    girl = {
      ...girl,
      elbowL: gL.elbow,
      wristL: gL.wrist,
      elbowR: gR.elbow,
      wristR: gR.wrist,
      fingerPoseL: 'heart_tender',
      fingerPoseR: 'heart_tender',
      handMudra: 'open_flare',
    };
    boy = {
      ...boy,
      elbowL: bL.elbow,
      wristL: bL.wrist,
      elbowR: bR.elbow,
      wristR: bR.wrist,
      fingerPoseL: 'heart_tender',
      fingerPoseR: 'heart_tender',
      handMudra: 'open_flare',
    };
    skipAllPartnerHandSeparation = true;
  } else if (activeStory === 'shoulder_lean_sway') {
    // Tender intimate couple shoulder-lean sway (Girl tilts warmly toward Boy's chest/shoulder while Boy wraps her waist)
    const leanIn = 0.18 * holdBlend;
    girl = rotateUpperBodyAroundY(girl, gIsLeft ? leanIn : -leanIn);
    boy = rotateUpperBodyAroundY(boy, gIsLeft ? -leanIn * 1.1 : leanIn * 1.1);
    const blend = 0.86 * holdBlend;

    const gWaistBackHoldW: Vec3 = {
      x: gWaistW.x + (gIsLeft ? 0.025 : -0.025),
      y: gWaistW.y - 0.010,
      z: gWaistW.z - 0.048,
    };
    const bChestRestW: Vec3 = {
      x: bChestW.x + (gIsLeft ? -0.045 : 0.045),
      y: bChestW.y - 0.02,
      z: bChestW.z + 0.095,
    };
    if (gIsLeft) {
      const bIK = solveArmIKTarget(boy.shoulderL, toLocal(gWaistBackHoldW, bOff), boy.head, -1, blend, boy.elbowL, boy.wristL, boy.facingYaw);
      const gIK = solveArmIKTarget(girl.shoulderR, toLocal(bChestRestW, gOff), girl.head, 1, blend, girl.elbowR, girl.wristR, girl.facingYaw);
      boy = { ...boy, elbowL: bIK.elbow, wristL: bIK.wrist, fingerPoseL: 'heart_tender' };
      girl = { ...girl, elbowR: gIK.elbow, wristR: gIK.wrist, fingerPoseR: 'heart_tender', headTilt: girl.headTilt + 0.15 * holdBlend };
      skipBoyPartnerTorsoPushL = true;
      skipGirlPartnerTorsoPushR = true;
    } else {
      const bIK = solveArmIKTarget(boy.shoulderR, toLocal(gWaistBackHoldW, bOff), boy.head, 1, blend, boy.elbowR, boy.wristR, boy.facingYaw);
      const gIK = solveArmIKTarget(girl.shoulderL, toLocal(bChestRestW, gOff), girl.head, -1, blend, girl.elbowL, girl.wristL, girl.facingYaw);
      boy = { ...boy, elbowR: bIK.elbow, wristR: bIK.wrist, fingerPoseR: 'heart_tender' };
      girl = { ...girl, elbowL: gIK.elbow, wristL: gIK.wrist, fingerPoseL: 'heart_tender', headTilt: girl.headTilt - 0.15 * holdBlend };
      skipBoyPartnerTorsoPushR = true;
      skipGirlPartnerTorsoPushL = true;
    }
    skipAllPartnerHandSeparation = true;
  } else if (activeStory === 'shy_turn_pull_back') {
    // Classic Bollywood/Asian shy half-turn away + Boy catching Girl's hand/waist and pulling her smoothly back!
    const shyWave = Math.sin(phraseFrac * Math.PI);
    const turnAway = phraseFrac < 0.55 ? Math.sin((phraseFrac / 0.55) * Math.PI) * 0.56 : 0;
    const pullBackFace = phraseFrac >= 0.55 ? Math.sin(((phraseFrac - 0.55) / 0.45) * Math.PI * 0.5) * 0.36 : 0;
    girl = rotateUpperBodyAroundY(girl, gIsLeft ? -turnAway + pullBackFace : turnAway - pullBackFace);
    boy = rotateUpperBodyAroundY(boy, gIsLeft ? -0.30 * holdBlend : 0.30 * holdBlend);

    const catchBlend = Math.max(0, Math.min(1, (phraseFrac - 0.35) / 0.35)) * holdBlend;
    const claspW: Vec3 = {
      x: midX,
      y: waistMidY + 0.08 + shyWave * 0.02,
      z: Math.max(gChestW.z, bChestW.z) + 0.14,
    };
    if (catchBlend > 0.05) {
      if (gIsLeft) {
        const gIK = solveArmIKTarget(girl.shoulderR, toLocal(claspW, gOff), girl.head, 1, catchBlend * 0.85, girl.elbowR, girl.wristR, girl.facingYaw);
        const bIK = solveArmIKTarget(boy.shoulderL, toLocal(claspW, bOff), boy.head, -1, catchBlend * 0.85, boy.elbowL, boy.wristL, boy.facingYaw);
        girl = { ...girl, elbowR: gIK.elbow, wristR: gIK.wrist, fingerPoseR: 'heart_tender', headTilt: girl.headTilt - 0.09 * shyWave };
        boy = { ...boy, elbowL: bIK.elbow, wristL: bIK.wrist, fingerPoseL: 'heart_tender' };
      } else {
        const gIK = solveArmIKTarget(girl.shoulderL, toLocal(claspW, gOff), girl.head, -1, catchBlend * 0.85, girl.elbowL, girl.wristL, girl.facingYaw);
        const bIK = solveArmIKTarget(boy.shoulderR, toLocal(claspW, bOff), boy.head, 1, catchBlend * 0.85, boy.elbowR, boy.wristR, boy.facingYaw);
        girl = { ...girl, elbowL: gIK.elbow, wristL: gIK.wrist, fingerPoseL: 'heart_tender', headTilt: girl.headTilt + 0.09 * shyWave };
        boy = { ...boy, elbowR: bIK.elbow, wristR: bIK.wrist, fingerPoseR: 'heart_tender' };
      }
      skipAllPartnerHandSeparation = true;
    } else {
      girl = { ...girl, headTilt: girl.headTilt + (gIsLeft ? -0.09 : 0.09) * shyWave };
    }
  } else if (activeStory === 'sad_longing') {
    // Heartfelt couple Viraha / comforting sorrowful closeness
    const sadVariant = Math.floor(beatFloat / 8) % 3;
    const smoothSwing = Math.sin(phraseFrac * Math.PI * 2);
    const gTurnYaw =
      sadVariant === 0
        ? (gIsLeft ? 0.18 : -0.18)
        : sadVariant === 1
          ? (gIsLeft ? -0.22 + smoothSwing * 0.16 : 0.22 - smoothSwing * 0.16)
          : (gIsLeft ? 0.24 : -0.24);
    const bTurnYaw =
      sadVariant === 0
        ? (gIsLeft ? -0.28 : 0.28)
        : sadVariant === 1
          ? (gIsLeft ? -0.26 : 0.26)
          : (gIsLeft ? -0.24 : 0.24);
    girl = rotateUpperBodyAroundY(girl, gTurnYaw * holdBlend);
    boy = rotateUpperBodyAroundY(boy, bTurnYaw * holdBlend);

    if (sadVariant === 0) {
      // Boy tenderly rests comforting hand on Girl's near shoulder while she bows softly
      const comfortBlend = 0.78 * holdBlend;
      const gShTargetW: Vec3 = {
        x: gShInW.x + (gIsLeft ? -0.015 : 0.015),
        y: gShInW.y + 0.018,
        z: gShInW.z + 0.036,
      };
      if (gIsLeft) {
        const bIK = solveArmIKTarget(boy.shoulderL, toLocal(gShTargetW, bOff), boy.head, -1, comfortBlend, boy.elbowL, boy.wristL, boy.facingYaw);
        boy = { ...boy, elbowL: bIK.elbow, wristL: bIK.wrist, fingerPoseL: 'heart_tender' };
        skipBoyPartnerTorsoPushL = true;
      } else {
        const bIK = solveArmIKTarget(boy.shoulderR, toLocal(gShTargetW, bOff), boy.head, 1, comfortBlend, boy.elbowR, boy.wristR, boy.facingYaw);
        boy = { ...boy, elbowR: bIK.elbow, wristR: bIK.wrist, fingerPoseR: 'heart_tender' };
        skipBoyPartnerTorsoPushR = true;
      }
      girl = { ...girl, headNod: girl.headNod + 0.07 * holdBlend };
      skipAllPartnerHandSeparation = true;
    } else if (sadVariant === 1 && phraseFrac > 0.52) {
      const climaxU = (phraseFrac - 0.52) / 0.48;
      const climaxBlend = Math.sin(climaxU * Math.PI) * 0.62;
      const reachY = waistMidY + 0.06;
      const gYearnW: Vec3 = { x: midX - (gIsLeft ? 0.055 : -0.055), y: reachY, z: midZ };
      const bYearnW: Vec3 = { x: midX + (gIsLeft ? 0.055 : -0.055), y: reachY + 0.01, z: midZ };

      const gInnerIK = gIsLeft
        ? solveArmIKTarget(girl.shoulderR, toLocal(gYearnW, gOff), girl.head, 1, climaxBlend, girl.elbowR, girl.wristR, girl.facingYaw)
        : solveArmIKTarget(girl.shoulderL, toLocal(gYearnW, gOff), girl.head, -1, climaxBlend, girl.elbowL, girl.wristL, girl.facingYaw);
      const bInnerIK = gIsLeft
        ? solveArmIKTarget(boy.shoulderL, toLocal(bYearnW, bOff), boy.head, -1, climaxBlend, boy.elbowL, boy.wristL, boy.facingYaw)
        : solveArmIKTarget(boy.shoulderR, toLocal(bYearnW, bOff), boy.head, 1, climaxBlend, boy.elbowR, boy.wristR, boy.facingYaw);

      girl = gIsLeft
        ? { ...girl, elbowR: gInnerIK.elbow, wristR: gInnerIK.wrist, fingerPoseR: 'ballad_reach' }
        : { ...girl, elbowL: gInnerIK.elbow, wristL: gInnerIK.wrist, fingerPoseL: 'ballad_reach' };
      boy = gIsLeft
        ? { ...boy, elbowL: bInnerIK.elbow, wristL: bInnerIK.wrist, fingerPoseL: 'ballad_reach' }
        : { ...boy, elbowR: bInnerIK.elbow, wristR: bInnerIK.wrist, fingerPoseR: 'ballad_reach' };
    } else if (sadVariant === 2) {
      // Gentle sorrowful low hand-in-hand sway at waist height
      const claspY = waistMidY + 0.04;
      const targetW: Vec3 = { x: midX, y: claspY, z: midZ - 0.04 };
      if (gIsLeft) {
        const gIK = solveArmIKTarget(girl.shoulderR, toLocal(targetW, gOff), girl.head, 1, 0.78 * holdBlend, girl.elbowR, girl.wristR, girl.facingYaw);
        const bIK = solveArmIKTarget(boy.shoulderL, toLocal(targetW, bOff), boy.head, -1, 0.78 * holdBlend, boy.elbowL, boy.wristL, boy.facingYaw);
        girl = { ...girl, elbowR: gIK.elbow, wristR: gIK.wrist, fingerPoseR: 'heart_tender' };
        boy = { ...boy, elbowL: bIK.elbow, wristL: bIK.wrist, fingerPoseL: 'heart_tender' };
      } else {
        const gIK = solveArmIKTarget(girl.shoulderL, toLocal(targetW, gOff), girl.head, -1, 0.78 * holdBlend, girl.elbowL, girl.wristL, girl.facingYaw);
        const bIK = solveArmIKTarget(boy.shoulderR, toLocal(targetW, bOff), boy.head, 1, 0.78 * holdBlend, boy.elbowR, boy.wristR, boy.facingYaw);
        girl = { ...girl, elbowL: gIK.elbow, wristL: gIK.wrist, fingerPoseL: 'heart_tender' };
        boy = { ...boy, elbowR: bIK.elbow, wristR: bIK.wrist, fingerPoseR: 'heart_tender' };
      }
      skipAllPartnerHandSeparation = true;
    }
  } else if (activeStory === 'heart_confession') {
    const faceIn = 0.34 * holdBlend;
    const peakBlend = Math.pow(holdBlend, 1.3) * 0.72;
    girl = rotateUpperBodyAroundY(girl, gIsLeft ? faceIn : -faceIn);
    boy = rotateUpperBodyAroundY(boy, gIsLeft ? -faceIn * 1.15 : faceIn * 1.15);

    const bHeartW = toWorld(
      addVec3(boy.chest, rotateY({ x: gIsLeft ? 0.02 : -0.02, y: -0.03, z: 0.17 }, boy.facingYaw)),
      bOff
    );
    const bWelcomeW: Vec3 = {
      x: midX + (gIsLeft ? 0.03 : -0.03),
      y: waistMidY + 0.10,
      z: midZ + 0.02,
    };
    const bHeartIK = gIsLeft
      ? solveArmIKTarget(boy.shoulderR, toLocal(bHeartW, bOff), boy.head, 1, peakBlend, boy.elbowR, boy.wristR, boy.facingYaw)
      : solveArmIKTarget(boy.shoulderL, toLocal(bHeartW, bOff), boy.head, -1, peakBlend, boy.elbowL, boy.wristL, boy.facingYaw);
    const bOfferIK = gIsLeft
      ? solveArmIKTarget(boy.shoulderL, toLocal(bWelcomeW, bOff), boy.head, -1, peakBlend, boy.elbowL, boy.wristL, boy.facingYaw)
      : solveArmIKTarget(boy.shoulderR, toLocal(bWelcomeW, bOff), boy.head, 1, peakBlend, boy.elbowR, boy.wristR, boy.facingYaw);

    boy = gIsLeft
      ? {
          ...boy,
          elbowL: bOfferIK.elbow,
          wristL: bOfferIK.wrist,
          wristPitchL: -0.18,
          wristRollL: -0.45,
          fingerPoseL: 'ballad_reach',
          elbowR: bHeartIK.elbow,
          wristR: bHeartIK.wrist,
          wristPitchR: 0.30,
          wristRollR: 0.15,
          fingerPoseR: 'heart_tender',
          handMudra: 'open_flare',
        }
      : {
          ...boy,
          elbowR: bOfferIK.elbow,
          wristR: bOfferIK.wrist,
          wristPitchR: -0.18,
          wristRollR: 0.45,
          fingerPoseR: 'ballad_reach',
          elbowL: bHeartIK.elbow,
          wristL: bHeartIK.wrist,
          wristPitchL: 0.30,
          wristRollL: -0.15,
          fingerPoseL: 'heart_tender',
          handMudra: 'open_flare',
        };
    girl = {
      ...girl,
      headTilt: girl.headTilt + (gIsLeft ? -0.06 : 0.06) * holdBlend,
      handMudra: 'mudra',
      fingerPoseL: 'lotus',
      fingerPoseR: 'lotus',
    };
  } else if (activeStory === 'hand_hold_sway') {
    const faceIn = 0.28 * holdBlend;
    girl = rotateUpperBodyAroundY(girl, gIsLeft ? faceIn : -faceIn);
    boy = rotateUpperBodyAroundY(boy, gIsLeft ? -faceIn : faceIn);

    // Relaxed, natural waist-to-lower-chest hand hold (NOT high in the air!)
    const claspY = waistMidY + 0.09 + Math.sin(tSec * 2.8) * 0.024;
    const gTargetW: Vec3 = { x: midX - (gIsLeft ? 0.022 : -0.022), y: claspY, z: midZ - 0.02 };
    const bTargetW: Vec3 = { x: midX + (gIsLeft ? 0.022 : -0.022), y: claspY + 0.008, z: midZ - 0.02 };
    if (gIsLeft) {
      const gIK = solveArmIKTarget(girl.shoulderR, toLocal(gTargetW, gOff), girl.head, 1, 0.84 * holdBlend, girl.elbowR, girl.wristR, girl.facingYaw);
      const bIK = solveArmIKTarget(boy.shoulderL, toLocal(bTargetW, bOff), boy.head, -1, 0.84 * holdBlend, boy.elbowL, boy.wristL, boy.facingYaw);
      girl = { ...girl, elbowR: gIK.elbow, wristR: gIK.wrist, wristPitchR: 0.16, wristRollR: -0.32, fingerPoseR: 'heart_tender', handMudra: 'open_flare' };
      boy = { ...boy, elbowL: bIK.elbow, wristL: bIK.wrist, wristPitchL: 0.16, wristRollL: 0.32, fingerPoseL: 'heart_tender', handMudra: 'open_flare' };
    } else {
      const gIK = solveArmIKTarget(girl.shoulderL, toLocal(gTargetW, gOff), girl.head, -1, 0.84 * holdBlend, girl.elbowL, girl.wristL, girl.facingYaw);
      const bIK = solveArmIKTarget(boy.shoulderR, toLocal(bTargetW, bOff), boy.head, 1, 0.84 * holdBlend, boy.elbowR, boy.wristR, boy.facingYaw);
      girl = { ...girl, elbowL: gIK.elbow, wristL: gIK.wrist, wristPitchL: 0.16, wristRollL: 0.32, fingerPoseL: 'heart_tender', handMudra: 'open_flare' };
      boy = { ...boy, elbowR: bIK.elbow, wristR: bIK.wrist, wristPitchR: 0.16, wristRollR: -0.32, fingerPoseR: 'heart_tender', handMudra: 'open_flare' };
    }
    skipAllPartnerHandSeparation = true;
  } else if (activeStory === 'underarm_twirl') {
    // Smooth 360° underarm twirl (0..0.66) followed by warm romantic waist-catch at end of phrase (0.66..1.0)!
    const spinU = Math.max(0, Math.min(1, (phraseFrac - 0.10) / 0.56));
    const spinSmooth = spinU * spinU * (3 - 2 * spinU);
    girl = rotatePoseAroundY(girl, spinSmooth * Math.PI * 2);
    boy = rotateUpperBodyAroundY(boy, (gIsLeft ? -0.22 : 0.22) * holdBlend);

    const gHeadW = toWorld(girl.head, gOff);
    const catchU = Math.max(0, Math.min(1, (phraseFrac - 0.66) / 0.24));
    const catchSmooth = catchU * catchU * (3 - 2 * catchU);
    const archY = Math.max(gHeadW.y, boy.head.y + bOff.y) + 0.16;

    const gTargetW: Vec3 = {
      x: lerpNum(gHeadW.x, midX, catchSmooth),
      y: lerpNum(archY, waistMidY + 0.08, catchSmooth),
      z: lerpNum(gHeadW.z + 0.04, midZ, catchSmooth),
    };
    const gWaistCatchW: Vec3 = {
      x: gWaistW.x + (gIsLeft ? 0.040 : -0.040),
      y: gWaistW.y - 0.012,
      z: gWaistW.z - 0.040,
    };
    const bTargetW: Vec3 =
      catchSmooth > 0.35
        ? lerpVec3({ x: gHeadW.x + (gIsLeft ? 0.05 : -0.05), y: archY + 0.01, z: gHeadW.z + 0.06 }, gWaistCatchW, catchSmooth)
        : { x: gHeadW.x + (gIsLeft ? 0.05 : -0.05), y: archY + 0.01, z: gHeadW.z + 0.06 };

    if (gIsLeft) {
      const gIK = solveArmIKTarget(girl.shoulderR, toLocal(gTargetW, gOff), girl.head, 1, 0.80 * holdBlend, girl.elbowR, girl.wristR, girl.facingYaw);
      const bIK = solveArmIKTarget(boy.shoulderL, toLocal(bTargetW, bOff), boy.head, -1, 0.80 * holdBlend, boy.elbowL, boy.wristL, boy.facingYaw);
      girl = { ...girl, elbowR: gIK.elbow, wristR: gIK.wrist, fingerPoseR: 'lotus', fingerPoseL: 'open_flare', handMudra: 'open_flare' };
      boy = { ...boy, elbowL: bIK.elbow, wristL: bIK.wrist, fingerPoseL: 'heart_tender', handMudra: 'open_flare' };
      if (catchSmooth > 0.35) skipBoyPartnerTorsoPushL = true;
    } else {
      const gIK = solveArmIKTarget(girl.shoulderL, toLocal(gTargetW, gOff), girl.head, -1, 0.80 * holdBlend, girl.elbowL, girl.wristL, girl.facingYaw);
      const bIK = solveArmIKTarget(boy.shoulderR, toLocal(bTargetW, bOff), boy.head, 1, 0.80 * holdBlend, boy.elbowR, boy.wristR, boy.facingYaw);
      girl = { ...girl, elbowL: gIK.elbow, wristL: gIK.wrist, fingerPoseL: 'lotus', fingerPoseR: 'open_flare', handMudra: 'open_flare' };
      boy = { ...boy, elbowR: bIK.elbow, wristR: bIK.wrist, fingerPoseR: 'heart_tender', handMudra: 'open_flare' };
      if (catchSmooth > 0.35) skipBoyPartnerTorsoPushR = true;
    }
    skipAllPartnerHandSeparation = true;
  } else if (activeStory === 'playful_tease') {
    const gYaw = (gIsLeft ? 0.26 : -0.26) * holdBlend;
    const bYaw = (gIsLeft ? -0.32 : 0.32) * holdBlend;
    girl = rotateUpperBodyAroundY(girl, gYaw);
    boy = rotateUpperBodyAroundY(boy, bYaw);
  } else if (activeStory === 'romantic_gaze') {
    const faceIn = 0.28 * holdBlend;
    girl = rotateUpperBodyAroundY(girl, gIsLeft ? faceIn : -faceIn);
    boy = rotateUpperBodyAroundY(boy, gIsLeft ? -faceIn : faceIn);
  } else if (activeStory === 'orbit_circle') {
    const faceIn = 0.24 * holdBlend;
    girl = rotateUpperBodyAroundY(girl, gIsLeft ? faceIn : -faceIn);
    boy = rotateUpperBodyAroundY(boy, gIsLeft ? -faceIn : faceIn);
  } else if (activeStory === 'bhangra_celebration') {
    const bounceGlance = Math.sin(phraseFrac * Math.PI * 2) * 0.20;
    girl = rotateUpperBodyAroundY(girl, gIsLeft ? 0.18 + bounceGlance : -0.18 - bounceGlance);
    boy = rotateUpperBodyAroundY(boy, gIsLeft ? -0.18 + bounceGlance : 0.18 - bounceGlance);
  } else {
    const glance = Math.sin(phraseFrac * Math.PI) * 0.18;
    girl = rotateUpperBodyAroundY(girl, gIsLeft ? glance : -glance);
    boy = rotateUpperBodyAroundY(boy, gIsLeft ? -glance : glance);
  }

  // Calibrated World-Space Partner Body/Hair/Leg Keep-Out Shields (realistic anatomical mesh radii!)
  const pushPointOutFromPartner = (
    ptW: Vec3,
    partner: DancerSkeletonPose,
    pOff: Vec3,
    partnerIsBoy: boolean,
    scale = 1.0,
    skipTorsoPush = false
  ): Vec3 => {
    const pChestW = toWorld(partner.chest, pOff);
    const pPelvisW = toWorld(partner.pelvis, pOff);
    const pHeadW = toWorld(partner.head, pOff);
    const pHairBackW = addVec3(pChestW, rotateY({ x: 0, y: -0.04, z: -0.07 }, partner.facingYaw));
    const pHipLW = toWorld(partner.hipL, pOff);
    const pKneeLW = toWorld(partner.kneeL, pOff);
    const pAnkleLW = toWorld(partner.ankleL, pOff);
    const pHipRW = toWorld(partner.hipR, pOff);
    const pKneeRW = toWorld(partner.kneeR, pOff);
    const pAnkleRW = toWorld(partner.ankleR, pOff);

    const torsoR = (partnerIsBoy ? 0.145 : 0.125) * scale;
    const legR = 0.105 * scale;
    const headR = (partnerIsBoy ? 0.122 : 0.128) * scale;
    const fb = { x: ptW.x - pChestW.x, y: 0, z: ptW.z - pChestW.z + 0.12 };

    let out = pushPointClearOfSphere(ptW, pHeadW, headR, fb);
    if (!partnerIsBoy) {
      out = pushPointClearOfSegment(out, pHeadW, pHairBackW, 0.122 * scale, fb);
    }
    if (!skipTorsoPush) {
      out = pushPointClearOfSegment(out, pPelvisW, pChestW, torsoR, fb);
      out = pushPointClearOfSphere(out, pChestW, torsoR + 0.010, fb);
      out = pushPointClearOfSphere(out, pPelvisW, torsoR, fb);
    }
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
    partnerIsBoy: boolean,
    skipPushL: boolean,
    skipPushR: boolean
  ): DancerSkeletonPose => {
    const pushArmChain = (
      shoulderL: Vec3,
      elbowL: Vec3,
      wristL: Vec3,
      sideSign: -1 | 1,
      skipTorso: boolean
    ): { elbow: Vec3; wrist: Vec3 } => {
      const eW = pushPointOutFromPartner(toWorld(elbowL, selfOff), partner, partnerOff, partnerIsBoy, 0.90, skipTorso);
      let wW = pushPointOutFromPartner(toWorld(wristL, selfOff), partner, partnerOff, partnerIsBoy, 1.0, skipTorso);

      const fMidW = pushPointOutFromPartner(lerpVec3(eW, wW, 0.5), partner, partnerOff, partnerIsBoy, 0.94, skipTorso);
      wW = {
        x: wW.x + (fMidW.x - (eW.x + wW.x) * 0.5),
        y: wW.y + (fMidW.y - (eW.y + wW.y) * 0.5),
        z: wW.z + (fMidW.z - (eW.z + wW.z) * 0.5),
      };

      const fx = wW.x - eW.x;
      const fy = wW.y - eW.y;
      const fz = wW.z - eW.z;
      const fLen = Math.hypot(fx, fy, fz) || 1;
      const tipW: Vec3 = {
        x: wW.x + (fx / fLen) * 0.075,
        y: wW.y + (fy / fLen) * 0.075,
        z: wW.z + (fz / fLen) * 0.075,
      };
      const pushedTip = pushPointOutFromPartner(tipW, partner, partnerOff, partnerIsBoy, 0.96, skipTorso);
      wW = {
        x: wW.x + (pushedTip.x - tipW.x),
        y: wW.y + (pushedTip.y - tipW.y),
        z: wW.z + (pushedTip.z - tipW.z),
      };

      return solveArmIKTarget(
        shoulderL,
        toLocal(wW, selfOff),
        self.head,
        sideSign,
        1.0,
        toLocal(eW, selfOff),
        toLocal(wW, selfOff),
        self.facingYaw
      );
    };

    const aL = pushArmChain(self.shoulderL, self.elbowL, self.wristL, -1, skipPushL);
    const aR = pushArmChain(self.shoulderR, self.elbowR, self.wristR, 1, skipPushR);

    return enforceSelfPoseClearance(
      { ...self, elbowL: aL.elbow, wristL: aL.wrist, elbowR: aR.elbow, wristR: aR.wrist },
      selfIsGirl
    );
  };

  for (let pass = 0; pass < 2; pass++) {
    girl = clampAgainstPartner(girl, gOff, true, boy, bOff, true, skipGirlPartnerTorsoPushL, skipGirlPartnerTorsoPushR);
    boy = clampAgainstPartner(boy, bOff, false, girl, gOff, false, skipBoyPartnerTorsoPushL, skipBoyPartnerTorsoPushR);
  }

  if (!skipAllPartnerHandSeparation) {
    // Separate free arms/hands when NOT deliberately holding hands or embracing
    const separatePartnerArmsAndHands = (gSide: 'L' | 'R', bSide: 'L' | 'R') => {
      const gS = gSide === 'L' ? girl.shoulderL : girl.shoulderR;
      const gE = gSide === 'L' ? girl.elbowL : girl.elbowR;
      const gW = gSide === 'L' ? girl.wristL : girl.wristR;
      const bS = bSide === 'L' ? boy.shoulderL : boy.shoulderR;
      const bE = bSide === 'L' ? boy.elbowL : boy.elbowR;
      const bW = bSide === 'L' ? boy.wristL : boy.wristR;

      const gWW = toWorld(gW, gOff);
      const bWW = toWorld(bW, bOff);
      const gEW = toWorld(gE, gOff);
      const bEW = toWorld(bE, bOff);

      const gFDir = { x: gWW.x - gEW.x, y: gWW.y - gEW.y, z: gWW.z - gEW.z };
      const gFLen = Math.hypot(gFDir.x, gFDir.y, gFDir.z) || 1;
      const gHandMid = {
        x: gWW.x + (gFDir.x / gFLen) * 0.050,
        y: gWW.y + (gFDir.y / gFLen) * 0.050,
        z: gWW.z + (gFDir.z / gFLen) * 0.050,
      };

      const bFDir = { x: bWW.x - bEW.x, y: bWW.y - bEW.y, z: bWW.z - bEW.z };
      const bFLen = Math.hypot(bFDir.x, bFDir.y, bFDir.z) || 1;
      const bHandMid = {
        x: bWW.x + (bFDir.x / bFLen) * 0.050,
        y: bWW.y + (bFDir.y / bFLen) * 0.050,
        z: bWW.z + (bFDir.z / bFLen) * 0.050,
      };

      let totalPushX = 0;
      let totalPushY = 0;
      let totalPushZ = 0;

      const hvx = gHandMid.x - bHandMid.x;
      const hvy = gHandMid.y - bHandMid.y;
      const hvz = gHandMid.z - bHandMid.z;
      const hDist = Math.hypot(hvx, hvy, hvz);
      const minHandDist = 0.165;
      if (hDist < minHandDist) {
        const push = (minHandDist - hDist) * 0.55;
        const nx = hDist > 0.001 ? hvx / hDist : gIsLeft ? -1 : 1;
        const ny = hDist > 0.001 ? hvy / hDist : 0;
        const nz = hDist > 0.001 ? hvz / hDist : 0.15;
        totalPushX += nx * push;
        totalPushY += ny * push;
        totalPushZ += nz * push;
      }

      const pushedGW = pushPointClearOfSegment(gWW, bEW, bHandMid, 0.125, { x: gIsLeft ? -1 : 1, y: 0, z: 0.2 });
      const pushedBW = pushPointClearOfSegment(bWW, gEW, gHandMid, 0.125, { x: gIsLeft ? 1 : -1, y: 0, z: 0.2 });
      totalPushX += ((pushedGW.x - gWW.x) - (pushedBW.x - bWW.x)) * 0.5;
      totalPushY += ((pushedGW.y - gWW.y) - (pushedBW.y - bWW.y)) * 0.5;
      totalPushZ += ((pushedGW.z - gWW.z) - (pushedBW.z - bWW.z)) * 0.5;

      if (Math.abs(totalPushX) + Math.abs(totalPushY) + Math.abs(totalPushZ) > 0.0005) {
        const nextGW = toLocal({ x: gWW.x + totalPushX, y: gWW.y + totalPushY, z: gWW.z + totalPushZ }, gOff);
        const nextBW = toLocal({ x: bWW.x - totalPushX, y: bWW.y - totalPushY, z: bWW.z - totalPushZ }, bOff);
        if (gSide === 'L') {
          const ik = solveArmIKTarget(gS, nextGW, girl.head, -1, 1.0, gE, gW, girl.facingYaw);
          girl = enforceSelfPoseClearance({ ...girl, elbowL: ik.elbow, wristL: ik.wrist }, true);
        } else {
          const ik = solveArmIKTarget(gS, nextGW, girl.head, 1, 1.0, gE, gW, girl.facingYaw);
          girl = enforceSelfPoseClearance({ ...girl, elbowR: ik.elbow, wristR: ik.wrist }, true);
        }
        if (bSide === 'L') {
          const ik = solveArmIKTarget(bS, nextBW, boy.head, -1, 1.0, bE, bW, boy.facingYaw);
          boy = enforceSelfPoseClearance({ ...boy, elbowL: ik.elbow, wristL: ik.wrist }, false);
        } else {
          const ik = solveArmIKTarget(bS, nextBW, boy.head, 1, 1.0, bE, bW, boy.facingYaw);
          boy = enforceSelfPoseClearance({ ...boy, elbowR: ik.elbow, wristR: ik.wrist }, false);
        }
      }
    };
    for (let iter = 0; iter < 2; iter++) {
      separatePartnerArmsAndHands('L', 'L');
      separatePartnerArmsAndHands('L', 'R');
      separatePartnerArmsAndHands('R', 'L');
      separatePartnerArmsAndHands('R', 'R');
    }
    girl = clampAgainstPartner(girl, gOff, true, boy, bOff, true, skipGirlPartnerTorsoPushL, skipGirlPartnerTorsoPushR);
    boy = clampAgainstPartner(boy, bOff, false, girl, gOff, false, skipBoyPartnerTorsoPushL, skipBoyPartnerTorsoPushR);
  }

  return {
    boyPose: boy,
    girlPose: girl,
    boyOffset: bOff,
    girlOffset: gOff,
  };
}
