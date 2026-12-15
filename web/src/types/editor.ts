export type HSLChannelKey =
  | "red"
  | "orange"
  | "yellow"
  | "green"
  | "aqua"
  | "blue"
  | "purple"
  | "magenta";

export interface HSLChannel {
  h: number; // -100 to 100
  s: number; // -100 to 100
  l: number; // -100 to 100
}

export type HSLMap = Record<HSLChannelKey, HSLChannel>;

export interface CurvePoint {
  x: number; // 0 to 1
  y: number; // 0 to 1
}

export interface ToneCurve {
  rgb: CurvePoint[];
  r: CurvePoint[];
  g: CurvePoint[];
  b: CurvePoint[];
}

export type AspectRatio =
  | "original"
  | "1:1"
  | "4:5"
  | "3:2"
  | "16:9"
  | "9:16";

export interface ImportedLut {
  name: string;
  size: number;
  /** Flattened RGB triplets in [0, 1], length = size^3 * 3 */
  data: number[];
}

export interface EditAdjustments {
  // Light
  exposure: number; // -100 to 100
  contrast: number; // -100 to 100
  highlights: number; // -100 to 100
  shadows: number; // -100 to 100
  whites: number; // -100 to 100
  blacks: number; // -100 to 100

  // Color
  temperature: number; // -100 to 100
  tint: number; // -100 to 100
  vibrance: number; // -100 to 100
  saturation: number; // -100 to 100

  // HSL
  hsl: HSLMap;

  // Tone Curve
  curve: ToneCurve;

  // Split Toning
  shadowHue: number; // 0 to 360
  shadowSat: number; // 0 to 100
  highlightHue: number; // 0 to 360
  highlightSat: number; // 0 to 100

  // Effects
  clarity: number; // -100 to 100
  dehaze: number; // -100 to 100
  sharpen: number; // 0 to 100
  vignette: number; // -100 to 100
  grain: number; // 0 to 100
  fade: number; // 0 to 100

  // Transform
  rotate: number; // -45 to 45
  rotate90: 0 | 90 | 180 | 270;
  flipH: boolean;
  flipV: boolean;
  aspectRatio: AspectRatio;

  // Optional 3D LUT
  lut?: ImportedLut | null;
  lutStrength: number; // 0 to 100
}

export type PresetCategory =
  | "All"
  | "Signature"
  | "Custom"
  | "Film"
  | "Cinematic"
  | "Moody"
  | "Portrait"
  | "Vintage"
  | "B&W";

export interface Preset {
  id: string;
  name: string;
  category: Exclude<PresetCategory, "All">;
  description?: string;
  isCustom?: boolean;
  createdAt: number;
  accent: [string, string];
  adjustments: Partial<EditAdjustments>;
}

export interface PhotoItem {
  id: string;
  name: string;
  url: string;
  width: number;
  height: number;
  adjustments: EditAdjustments;
  activePresetId: string | null;
  presetIntensity: number; // 0 to 100
}

export type ExportFormat = "image/jpeg" | "image/png" | "image/webp";

export const HSL_CHANNELS: {
  key: HSLChannelKey;
  label: string;
  swatch: string;
  centerHue: number;
}[] = [
  { key: "red", label: "Red", swatch: "#EF4444", centerHue: 0 },
  { key: "orange", label: "Orange", swatch: "#F97316", centerHue: 30 },
  { key: "yellow", label: "Yellow", swatch: "#EAB308", centerHue: 60 },
  { key: "green", label: "Green", swatch: "#22C55E", centerHue: 120 },
  { key: "aqua", label: "Aqua", swatch: "#06B6D4", centerHue: 180 },
  { key: "blue", label: "Blue", swatch: "#3B82F6", centerHue: 230 },
  { key: "purple", label: "Purple", swatch: "#8B5CF6", centerHue: 275 },
  { key: "magenta", label: "Magenta", swatch: "#EC4899", centerHue: 320 },
];

export function createDefaultHSL(): HSLMap {
  return {
    red: { h: 0, s: 0, l: 0 },
    orange: { h: 0, s: 0, l: 0 },
    yellow: { h: 0, s: 0, l: 0 },
    green: { h: 0, s: 0, l: 0 },
    aqua: { h: 0, s: 0, l: 0 },
    blue: { h: 0, s: 0, l: 0 },
    purple: { h: 0, s: 0, l: 0 },
    magenta: { h: 0, s: 0, l: 0 },
  };
}

export function createDefaultCurve(): ToneCurve {
  return {
    rgb: [
      { x: 0, y: 0 },
      { x: 1, y: 1 },
    ],
    r: [
      { x: 0, y: 0 },
      { x: 1, y: 1 },
    ],
    g: [
      { x: 0, y: 0 },
      { x: 1, y: 1 },
    ],
    b: [
      { x: 0, y: 0 },
      { x: 1, y: 1 },
    ],
  };
}

export function createDefaultAdjustments(): EditAdjustments {
  return {
    exposure: 0,
    contrast: 0,
    highlights: 0,
    shadows: 0,
    whites: 0,
    blacks: 0,
    temperature: 0,
    tint: 0,
    vibrance: 0,
    saturation: 0,
    hsl: createDefaultHSL(),
    curve: createDefaultCurve(),
    shadowHue: 220,
    shadowSat: 0,
    highlightHue: 40,
    highlightSat: 0,
    clarity: 0,
    dehaze: 0,
    sharpen: 0,
    vignette: 0,
    grain: 0,
    fade: 0,
    rotate: 0,
    rotate90: 0,
    flipH: false,
    flipV: false,
    aspectRatio: "original",
    lut: null,
    lutStrength: 100,
  };
}

export function cloneAdjustments(adj: EditAdjustments): EditAdjustments {
  return {
    ...adj,
    hsl: {
      red: { ...adj.hsl.red },
      orange: { ...adj.hsl.orange },
      yellow: { ...adj.hsl.yellow },
      green: { ...adj.hsl.green },
      aqua: { ...adj.hsl.aqua },
      blue: { ...adj.hsl.blue },
      purple: { ...adj.hsl.purple },
      magenta: { ...adj.hsl.magenta },
    },
    curve: {
      rgb: adj.curve.rgb.map((p) => ({ ...p })),
      r: adj.curve.r.map((p) => ({ ...p })),
      g: adj.curve.g.map((p) => ({ ...p })),
      b: adj.curve.b.map((p) => ({ ...p })),
    },
    lut: adj.lut ? { ...adj.lut } : null,
  };
}
