import {
  EditAdjustments,
  Preset,
  createDefaultAdjustments,
  createDefaultHSL,
} from "@/types/editor";
import { computeAutoEnhance } from "./imageEngine";

export interface GeneratedPresetCandidate {
  preset: Preset;
  reason: string;
}

/**
 * Analyzes the user's actual photo and generates 4 tailored, pro-grade photographic
 * presets calibrated specifically to its exposure, haze, and color balance.
 */
export function generatePresetsForPhoto(
  source: HTMLImageElement | HTMLCanvasElement,
  current: EditAdjustments
): GeneratedPresetCandidate[] {
  const base = computeAutoEnhance(source, current);
  const now = Date.now();

  // 1. Studio Portrait Glow — balanced, crisp, radiant skin & clean whites
  const studioGlow: EditAdjustments = {
    ...base,
    exposure: Math.min(28, base.exposure + 4),
    contrast: Math.min(34, base.contrast + 4),
    highlights: Math.max(-35, base.highlights - 8),
    shadows: Math.min(34, base.shadows + 8),
    whites: Math.min(24, base.whites + 6),
    blacks: Math.max(-26, base.blacks - 6),
    temperature: Math.min(22, base.temperature + 5),
    tint: Math.min(10, base.tint + 2),
    vibrance: Math.min(34, base.vibrance + 6),
    saturation: 4,
    dehaze: Math.min(38, base.dehaze + 8),
    clarity: 18,
    sharpen: 26,
    vignette: 14,
    hsl: {
      ...createDefaultHSL(),
      orange: { h: -3, s: 8, l: 10 },
      red: { h: 2, s: 10, l: 4 },
      green: { h: 6, s: 14, l: -2 },
    },
    curve: {
      rgb: [
        { x: 0, y: 0 },
        { x: 0.24, y: 0.21 },
        { x: 0.76, y: 0.81 },
        { x: 1, y: 1 },
      ],
      r: [{ x: 0, y: 0 }, { x: 1, y: 1 }],
      g: [{ x: 0, y: 0 }, { x: 1, y: 1 }],
      b: [{ x: 0, y: 0 }, { x: 1, y: 1 }],
    },
  };

  // 2. Vibrant Celebration — rich fabrics, deep crisp blacks, vivid natural pop
  const vibrantPop: EditAdjustments = {
    ...base,
    exposure: Math.min(28, base.exposure + 6),
    contrast: Math.min(38, base.contrast + 10),
    highlights: -18,
    shadows: Math.min(36, base.shadows + 10),
    whites: 16,
    blacks: Math.max(-28, base.blacks - 8),
    temperature: Math.min(24, base.temperature + 8),
    vibrance: 32,
    saturation: 10,
    dehaze: Math.min(40, base.dehaze + 10),
    clarity: 22,
    sharpen: 28,
    vignette: 16,
    highlightHue: 40,
    highlightSat: 14,
    hsl: {
      ...createDefaultHSL(),
      orange: { h: -4, s: 14, l: 10 },
      yellow: { h: -6, s: 14, l: 6 },
      green: { h: 10, s: 22, l: -2 },
      red: { h: 4, s: 16, l: 4 },
    },
  };

  // 3. Editorial Clean — neutral luxury whites, sculpted contrast, magazine finish
  const editorialClean: EditAdjustments = {
    ...base,
    exposure: Math.min(26, base.exposure + 5),
    contrast: Math.min(34, base.contrast + 6),
    highlights: -24,
    shadows: Math.min(32, base.shadows + 8),
    whites: 18,
    blacks: Math.max(-24, base.blacks - 6),
    temperature: Math.max(-10, base.temperature - 2),
    tint: 2,
    vibrance: 16,
    saturation: -4,
    dehaze: Math.min(36, base.dehaze + 8),
    clarity: 20,
    sharpen: 26,
    vignette: 14,
    shadowHue: 220,
    shadowSat: 10,
    highlightHue: 42,
    highlightSat: 8,
    hsl: {
      ...createDefaultHSL(),
      orange: { h: -2, s: 4, l: 12 },
      yellow: { h: -8, s: -12, l: 4 },
    },
  };

  // 4. Golden Cinema — warm luxury film glow, deep moody contrast, silky highlights
  const goldenCinema: EditAdjustments = {
    ...base,
    exposure: base.exposure + 2,
    contrast: Math.min(36, base.contrast + 8),
    highlights: -22,
    shadows: Math.min(28, base.shadows + 4),
    whites: 10,
    blacks: Math.max(-28, base.blacks - 10),
    temperature: Math.min(30, base.temperature + 14),
    tint: 4,
    vibrance: 20,
    saturation: 2,
    dehaze: Math.min(34, base.dehaze + 6),
    clarity: 16,
    sharpen: 20,
    vignette: 24,
    grain: 12,
    fade: 6,
    shadowHue: 215,
    shadowSat: 16,
    highlightHue: 38,
    highlightSat: 24,
    hsl: {
      ...createDefaultHSL(),
      orange: { h: -4, s: 10, l: 8 },
      green: { h: -8, s: -10, l: -6 },
    },
  };

  return [
    {
      reason: "Cuts haze, lifts shadow detail, and gives radiant skin + clean whites",
      preset: {
        id: `gen-studio-${now}`,
        name: "Studio Portrait Glow",
        category: "Signature",
        description: "Auto-calibrated for this photo: crisp blacks & luminous skin",
        isCustom: true,
        createdAt: now,
        accent: ["#7D4AFA", "#F59E0B"],
        adjustments: studioGlow,
      },
    },
    {
      reason: "Rich vibrant fabrics, deep crisp blacks, and punchy clarity",
      preset: {
        id: `gen-vibrant-${now + 1}`,
        name: "Vibrant Ceremony",
        category: "Signature",
        description: "Auto-calibrated for this photo: bold color & razor clarity",
        isCustom: true,
        createdAt: now + 1,
        accent: ["#F97316", "#10B981"],
        adjustments: vibrantPop,
      },
    },
    {
      reason: "Clean editorial white balance with sculpted magazine contrast",
      preset: {
        id: `gen-editorial-${now + 2}`,
        name: "Editorial Clean Pro",
        category: "Signature",
        description: "Auto-calibrated for this photo: clean neutral luxury look",
        isCustom: true,
        createdAt: now + 2,
        accent: ["#EAEAEA", "#3F3F46"],
        adjustments: editorialClean,
      },
    },
    {
      reason: "Warm golden highlights, subtle film grain, and rich shadow depth",
      preset: {
        id: `gen-cinema-${now + 3}`,
        name: "Golden Cinema",
        category: "Cinematic",
        description: "Auto-calibrated for this photo: warm editorial film grade",
        isCustom: true,
        createdAt: now + 3,
        accent: ["#D97706", "#1E1B4B"],
        adjustments: goldenCinema,
      },
    },
  ];
}

/**
 * Synthesizes a custom preset from a plain-English vibe prompt, grounded in the
 * photo's actual auto-enhanced tonal baseline.
 */
export function generatePresetFromPrompt(
  prompt: string,
  source: HTMLImageElement | HTMLCanvasElement | null,
  current: EditAdjustments
): Preset {
  const q = prompt.toLowerCase();
  const base = source
    ? computeAutoEnhance(source, current)
    : createDefaultAdjustments();

  const adj: EditAdjustments = {
    ...base,
    hsl: createDefaultHSL(),
  };

  let accent: [string, string] = ["#7D4AFA", "#4F46E5"];

  if (/(warm|gold|sun|sunset|amber|honey|wedding|glow)/.test(q)) {
    adj.temperature = Math.min(36, adj.temperature + 16);
    adj.highlightHue = 40;
    adj.highlightSat = 24;
    adj.hsl.orange = { h: -4, s: 10, l: 10 };
    accent = ["#F59E0B", "#EA580C"];
  }
  if (/(cool|cold|blue|nordic|winter|night|cyber|neon|teal)/.test(q)) {
    adj.temperature = Math.max(-32, adj.temperature - 18);
    adj.shadowHue = 205;
    adj.shadowSat = 28;
    accent = ["#06B6D4", "#3B82F6"];
  }
  if (/(moody|dark|drama|noir|deep|cinematic)/.test(q)) {
    adj.exposure = Math.max(-18, adj.exposure - 8);
    adj.contrast = Math.min(42, adj.contrast + 12);
    adj.blacks = Math.max(-30, adj.blacks - 12);
    adj.vignette = Math.max(adj.vignette, 28);
    adj.dehaze = Math.min(40, adj.dehaze + 10);
    accent = ["#52525B", "#18181B"];
  }
  if (/(bright|airy|clean|fresh|soft|pastel|light)/.test(q)) {
    adj.exposure = Math.min(28, adj.exposure + 10);
    adj.shadows = Math.min(38, adj.shadows + 14);
    adj.highlights = -18;
    adj.whites = Math.min(24, adj.whites + 10);
    accent = ["#E4E4E7", "#A1A1AA"];
  }
  if (/(vibrant|pop|punch|rich|vivid|colorful|crisp|sharp|hd|studio)/.test(q)) {
    adj.vibrance = Math.min(38, adj.vibrance + 12);
    adj.dehaze = Math.min(38, adj.dehaze + 10);
    adj.clarity = Math.min(32, adj.clarity + 10);
    adj.sharpen = Math.min(36, adj.sharpen + 10);
    accent = ["#7D4AFA", "#EC4899"];
  }
  if (/(film|vintage|retro|kodak|portra|grain|analog|fade|matte)/.test(q)) {
    adj.grain = Math.max(adj.grain, 22);
    adj.fade = Math.max(adj.fade, 14);
    adj.highlights = -20;
    accent = ["#D97706", "#65A30D"];
  }
  if (/(b&w|bw|black and white|monochrome|mono)/.test(q)) {
    adj.saturation = -100;
    adj.contrast = Math.min(44, adj.contrast + 14);
    adj.clarity = 24;
    accent = ["#FAFAFA", "#18181B"];
  }
  if (/(skin|portrait|melanin|beauty|face)/.test(q)) {
    adj.shadows = Math.min(34, adj.shadows + 8);
    adj.hsl.orange = { h: -3, s: 6, l: 12 };
    adj.hsl.red = { h: 2, s: 8, l: 4 };
  }

  const cleanTitle =
    prompt
      .trim()
      .split(/\s+/)
      .slice(0, 3)
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(" ") || "Custom Generated Look";

  return {
    id: `prompt-${Date.now()}`,
    name: cleanTitle,
    category: "Custom",
    description: `Generated from: "${prompt.trim()}"`,
    isCustom: true,
    createdAt: Date.now(),
    accent,
    adjustments: adj,
  };
}
