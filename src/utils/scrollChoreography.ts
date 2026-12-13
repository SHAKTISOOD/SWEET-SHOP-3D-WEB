import { SHOWCASE_SWEETS } from '../data/sweets';

export type ChapterId = 1 | 2 | 3 | 4 | 5 | 6;

export interface Vec3Tuple {
  x: number;
  y: number;
  z: number;
}

export interface ChapterDefinition {
  id: ChapterId;
  slug: string;
  label: string;
  start: number;
  end: number;
  anchorProgress: number;
}

export const CHAPTERS: ChapterDefinition[] = [
  { id: 1, slug: 'arrival', label: 'Storefront', start: 0.0, end: 0.18, anchorProgress: 0.0 },
  { id: 2, slug: 'opening', label: 'Opening', start: 0.18, end: 0.32, anchorProgress: 0.24 },
  { id: 3, slug: 'showcase', label: 'Mithai Counter', start: 0.32, end: 0.62, anchorProgress: 0.35 },
  { id: 4, slug: 'kitchen', label: 'Kadhai & Heritage', start: 0.62, end: 0.76, anchorProgress: 0.65 },
  { id: 5, slug: 'billing', label: 'Bill & Packing', start: 0.76, end: 0.90, anchorProgress: 0.83 },
  { id: 6, slug: 'location', label: 'Visit Us', start: 0.90, end: 1.0, anchorProgress: 0.96 },
];

export type LalajiAction =
  | 'wave'
  | 'walk-to-shutter'
  | 'lift-shutter'
  | 'walk-inside'
  | 'showcase-host'
  | 'fry-jalebi'
  | 'pack-box'
  | 'present-bill'
  | 'celebrate';

export interface LalajiKeyframeState {
  position: Vec3Tuple;
  rotationY: number;
  action: LalajiAction;
  actionPhase: number; // 0..1 within current action
}

export interface SceneChoreographyState {
  progress: number;
  chapterId: ChapterId;
  chapterProgress: number;
  isHeritageBeat: boolean;
  activeTrayIndex: number;
  trayBlend: number; // continuous 0..4
  shutterOpen: number; // 0 closed .. 1 fully open
  interiorWarmth: number; // 0..1 boost when inside
  cameraPosition: Vec3Tuple;
  cameraLookAt: Vec3Tuple;
  lalaji: LalajiKeyframeState;
}

export function clamp01(value: number): number {
  return Math.max(0, Math.min(1, value));
}

export function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0 || 1));
  return t * t * (3 - 2 * t);
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function lerpVec3(a: Vec3Tuple, b: Vec3Tuple, t: number): Vec3Tuple {
  return {
    x: lerp(a.x, b.x, t),
    y: lerp(a.y, b.y, t),
    z: lerp(a.z, b.z, t),
  };
}

export function getChapterForProgress(progress: number): ChapterDefinition {
  const p = clamp01(progress);
  for (let i = CHAPTERS.length - 1; i >= 0; i--) {
    if (p >= CHAPTERS[i].start) {
      return CHAPTERS[i];
    }
  }
  return CHAPTERS[0];
}

/**
 * Returns scroll progress that centers a specific showcase sweet tray (0..4) inside Chapter 3.
 */
export function getProgressForTray(trayIndex: number): number {
  const clamped = Math.max(0, Math.min(SHOWCASE_SWEETS.length - 1, trayIndex));
  const chapter3Start = 0.34;
  const chapter3Span = 0.255; // 0.34 -> 0.595
  return chapter3Start + (clamped / (SHOWCASE_SWEETS.length - 1)) * chapter3Span;
}

interface CameraKeyframe {
  t: number;
  pos: Vec3Tuple;
  look: Vec3Tuple;
}

const CAMERA_KEYFRAMES: CameraKeyframe[] = [
  // Ch 1: Wide exterior street view — storefront & Lalaji shifted slightly right of center
  { t: 0.0, pos: { x: -1.65, y: 2.38, z: 11.4 }, look: { x: -0.55, y: 2.35, z: 1.35 } },
  { t: 0.14, pos: { x: -1.25, y: 2.05, z: 8.6 }, look: { x: -0.25, y: 2.05, z: 1.35 } },
  // Ch 2: Shutter opening & entering doorway
  { t: 0.20, pos: { x: -0.65, y: 1.72, z: 5.8 }, look: { x: 0.05, y: 1.62, z: 1.2 } },
  { t: 0.26, pos: { x: -0.45, y: 1.68, z: 3.1 }, look: { x: 0.15, y: 1.50, z: -1.5 } },
  { t: 0.31, pos: { x: -1.15, y: 1.62, z: -0.65 }, look: { x: -0.85, y: 1.15, z: -3.1 } },
  // Ch 3: Mithai Showcase Counter (5 trays from x = -1.02 to +2.42)
  { t: 0.34, pos: { x: -1.50, y: 1.58, z: -1.68 }, look: { x: -1.34, y: 1.02, z: -3.12 } },
  { t: 0.405, pos: { x: -0.64, y: 1.58, z: -1.68 }, look: { x: -0.48, y: 1.02, z: -3.12 } },
  { t: 0.47, pos: { x: 0.22, y: 1.58, z: -1.68 }, look: { x: 0.38, y: 1.02, z: -3.12 } },
  { t: 0.535, pos: { x: 1.08, y: 1.58, z: -1.68 }, look: { x: 1.24, y: 1.02, z: -3.12 } },
  { t: 0.60, pos: { x: 1.94, y: 1.58, z: -1.68 }, look: { x: 2.10, y: 1.02, z: -3.12 } },
  // Ch 4A: Pan left cleanly past counter edge to live Kadhai Kitchen station & Lalaji
  { t: 0.65, pos: { x: -2.05, y: 1.82, z: -1.65 }, look: { x: -3.28, y: 1.24, z: -4.22 } },
  { t: 0.695, pos: { x: -2.12, y: 1.80, z: -1.85 }, look: { x: -3.25, y: 1.20, z: -4.20 } },
  // Ch 4B: Sweep past the Heritage Wall (rate board, portrait, brass 1965 plaque, mandir)
  { t: 0.735, pos: { x: -1.15, y: 2.08, z: -1.55 }, look: { x: -4.12, y: 2.02, z: -0.95 } },
  // Ch 5: Main Counter — Billing & Gift Box Packing (Lalaji & gift box framed cleanly on the right)
  { t: 0.785, pos: { x: -0.05, y: 1.84, z: -0.65 }, look: { x: 0.58, y: 1.48, z: -3.55 } },
  { t: 0.84, pos: { x: 0.08, y: 1.80, z: -1.10 }, look: { x: 0.65, y: 1.46, z: -3.65 } },
  // Ch 6: Location & Directions — warm hero medium framing of Lalaji behind counter
  { t: 0.92, pos: { x: 0.14, y: 1.80, z: -1.24 }, look: { x: 0.68, y: 1.48, z: -3.70 } },
  { t: 1.0, pos: { x: 0.18, y: 1.80, z: -1.30 }, look: { x: 0.70, y: 1.50, z: -3.72 } },
];

function sampleCamera(progress: number): { pos: Vec3Tuple; look: Vec3Tuple } {
  const p = clamp01(progress);
  for (let i = 0; i < CAMERA_KEYFRAMES.length - 1; i++) {
    const a = CAMERA_KEYFRAMES[i];
    const b = CAMERA_KEYFRAMES[i + 1];
    if (p >= a.t && p <= b.t) {
      const localT = smoothstep(a.t, b.t, p);
      return {
        pos: lerpVec3(a.pos, b.pos, localT),
        look: lerpVec3(a.look, b.look, localT),
      };
    }
  }
  const last = CAMERA_KEYFRAMES[CAMERA_KEYFRAMES.length - 1];
  return { pos: { ...last.pos }, look: { ...last.look } };
}

function sampleLalaji(progress: number, orderConfirmed: boolean): LalajiKeyframeState {
  const p = clamp01(progress);

  // Ch 1 (0.00 -> 0.14): Standing outside storefront waving warmly
  if (p < 0.14) {
    return {
      position: { x: 1.05, y: 0.02, z: 2.25 },
      rotationY: -0.18,
      action: 'wave',
      actionPhase: p / 0.14,
    };
  }

  // Transition to shutter (0.14 -> 0.19): Walks left toward shutter center
  if (p < 0.19) {
    const t = smoothstep(0.14, 0.19, p);
    return {
      position: lerpVec3({ x: 1.05, y: 0.02, z: 2.25 }, { x: 0.0, y: 0.02, z: 1.82 }, t),
      rotationY: lerp(-0.18, Math.PI, t),
      action: 'walk-to-shutter',
      actionPhase: t,
    };
  }

  // Ch 2A (0.19 -> 0.255): Bends down and lifts shutter upward
  if (p < 0.255) {
    const t = smoothstep(0.19, 0.255, p);
    return {
      position: { x: 0.0, y: 0.02, z: 1.82 },
      rotationY: Math.PI,
      action: 'lift-shutter',
      actionPhase: t,
    };
  }

  // Ch 2B (0.255 -> 0.32): Walks inside toward the counter
  if (p < 0.32) {
    const t = smoothstep(0.255, 0.32, p);
    return {
      position: lerpVec3({ x: 0.0, y: 0.02, z: 1.82 }, { x: 0.85, y: 0.02, z: -4.25 }, t),
      rotationY: lerp(Math.PI, 0.05, t),
      action: 'walk-inside',
      actionPhase: t,
    };
  }

  // Ch 3 (0.32 -> 0.61): Behind counter hosting the sweet trays
  if (p < 0.61) {
    const t = smoothstep(0.32, 0.61, p);
    return {
      position: { x: lerp(-0.4, 2.0, t), y: 0.02, z: -4.28 },
      rotationY: 0.0,
      action: 'showcase-host',
      actionPhase: t,
    };
  }

  // Ch 4 (0.61 -> 0.75): Walks to Kadhai station and fries swirling jalebis
  if (p < 0.75) {
    const walkIn = smoothstep(0.61, 0.645, p);
    const pos = lerpVec3({ x: 2.0, y: 0.02, z: -4.28 }, { x: -2.65, y: 0.02, z: -4.18 }, walkIn);
    return {
      position: pos,
      rotationY: lerp(0.0, -Math.PI / 2, walkIn),
      action: 'fry-jalebi',
      actionPhase: smoothstep(0.645, 0.75, p),
    };
  }

  // Ch 5A (0.75 -> 0.82): Moves behind main billing counter and packs the gift box
  if (p < 0.82) {
    const t = smoothstep(0.75, 0.80, p);
    return {
      position: lerpVec3({ x: -2.65, y: 0.02, z: -4.18 }, { x: 1.15, y: 0.02, z: -4.12 }, t),
      rotationY: lerp(-Math.PI / 2, -0.12, t),
      action: 'pack-box',
      actionPhase: smoothstep(0.78, 0.82, p),
    };
  }

  // Ch 5B & Ch 6 (0.82 -> 1.0): Presenting bill or celebrating if confirmed!
  return {
    position: { x: 1.15, y: 0.02, z: -4.12 },
    rotationY: -0.14,
    action: orderConfirmed ? 'celebrate' : 'present-bill',
    actionPhase: smoothstep(0.82, 1.0, p),
  };
}

export function evaluateChoreography(
  rawProgress: number,
  orderConfirmed = false,
): SceneChoreographyState {
  const progress = clamp01(rawProgress);
  const chapter = getChapterForProgress(progress);
  const chapterProgress = clamp01((progress - chapter.start) / (chapter.end - chapter.start || 1));

  // Shutter stays closed until 0.195, then lifts smoothly to 1.0 by 0.255
  const shutterOpen = smoothstep(0.195, 0.255, progress);

  // Continuous tray index (0..4) across Chapter 3 (0.34 -> 0.60)
  const rawTrayBlend = clamp01((progress - 0.34) / 0.26) * (SHOWCASE_SWEETS.length - 1);
  const activeTrayIndex = Math.round(rawTrayBlend);

  // Heritage wall sub-beat inside Chapter 4 (70% - 76%)
  const isHeritageBeat = progress >= 0.70 && progress < 0.76;

  // Interior lighting warmth increases as we pass through the doorway
  const interiorWarmth = smoothstep(0.21, 0.32, progress);

  const { pos: cameraPosition, look: cameraLookAt } = sampleCamera(progress);
  const lalaji = sampleLalaji(progress, orderConfirmed);

  return {
    progress,
    chapterId: chapter.id,
    chapterProgress,
    isHeritageBeat,
    activeTrayIndex,
    trayBlend: rawTrayBlend,
    shutterOpen,
    interiorWarmth,
    cameraPosition,
    cameraLookAt,
    lalaji,
  };
}
