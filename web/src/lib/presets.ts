import { Preset, createDefaultHSL } from "@/types/editor";

const hslWith = (overrides: Partial<ReturnType<typeof createDefaultHSL>>) => ({
  ...createDefaultHSL(),
  ...overrides,
});

export const BUILTIN_PRESETS: Preset[] = [
  // SIGNATURE (Pro Photographic "Instant Wonderful" Looks)
  {
    id: "luxe-studio",
    name: "Luxe Studio",
    category: "Signature",
    description: "Crisp blacks, dehazed clarity, luminous skin & full-frame camera pop",
    createdAt: 0.1,
    accent: ["#7D4AFA", "#EAEAEA"],
    adjustments: {
      exposure: 8,
      contrast: 18,
      highlights: -18,
      shadows: 18,
      whites: 12,
      blacks: -14,
      temperature: 6,
      tint: 2,
      vibrance: 20,
      saturation: 4,
      dehaze: 22,
      clarity: 18,
      sharpen: 24,
      vignette: 14,
      curve: {
        rgb: [
          { x: 0, y: 0 },
          { x: 0.22, y: 0.19 },
          { x: 0.78, y: 0.82 },
          { x: 1, y: 1 },
        ],
        r: [{ x: 0, y: 0 }, { x: 1, y: 1 }],
        g: [{ x: 0, y: 0 }, { x: 1, y: 1 }],
        b: [{ x: 0, y: 0 }, { x: 1, y: 1 }],
      },
      hsl: hslWith({
        orange: { h: -3, s: 6, l: 8 },
        red: { h: 2, s: 8, l: 2 },
        green: { h: 6, s: 10, l: -4 },
      }),
    },
  },
  {
    id: "leica-m11",
    name: "Leica M11",
    category: "Signature",
    description: "Iconic Leica micro-contrast, deep velvety blacks & rich true-to-life color",
    createdAt: 0.2,
    accent: ["#DC2626", "#18181B"],
    adjustments: {
      exposure: 4,
      contrast: 24,
      highlights: -20,
      shadows: 12,
      whites: 14,
      blacks: -18,
      temperature: 4,
      vibrance: 18,
      saturation: 6,
      dehaze: 26,
      clarity: 24,
      sharpen: 28,
      vignette: 18,
      hsl: hslWith({
        red: { h: -2, s: 16, l: -4 },
        orange: { h: -2, s: 4, l: 6 },
        blue: { h: -6, s: 10, l: -8 },
      }),
    },
  },
  {
    id: "editorial-vogue",
    name: "Editorial Vogue",
    category: "Signature",
    description: "High-fashion magazine polish with sculpted light and clean neutrals",
    createdAt: 0.3,
    accent: ["#F4F4F5", "#52525B"],
    adjustments: {
      exposure: 10,
      contrast: 20,
      highlights: -22,
      shadows: 22,
      whites: 16,
      blacks: -16,
      temperature: 4,
      tint: 3,
      vibrance: 16,
      saturation: -4,
      dehaze: 24,
      clarity: 16,
      sharpen: 26,
      vignette: 16,
      shadowHue: 220,
      shadowSat: 8,
      highlightHue: 40,
      highlightSat: 10,
      hsl: hslWith({
        orange: { h: -2, s: 4, l: 10 },
        yellow: { h: -6, s: -10, l: 4 },
      }),
    },
  },
  {
    id: "rich-melanin-glow",
    name: "Rich Melanin Glow",
    category: "Signature",
    description: "Radiant warm skin tones, gentle shadow lift & crisp vibrant fabrics",
    createdAt: 0.4,
    accent: ["#D97706", "#78350F"],
    adjustments: {
      exposure: 10,
      contrast: 16,
      highlights: -16,
      shadows: 24,
      whites: 10,
      blacks: -12,
      temperature: 10,
      tint: 4,
      vibrance: 22,
      saturation: 4,
      dehaze: 22,
      clarity: 14,
      sharpen: 22,
      vignette: 14,
      highlightHue: 38,
      highlightSat: 16,
      hsl: hslWith({
        orange: { h: -4, s: 8, l: 12 },
        red: { h: 4, s: 12, l: 4 },
        green: { h: 8, s: 16, l: -2 },
        yellow: { h: -6, s: 10, l: 4 },
      }),
    },
  },
  {
    id: "crisp-daylight",
    name: "Crisp Daylight",
    category: "Signature",
    description: "Cuts indoor haze, brightens muddy shadows & restores crystal-clear color",
    createdAt: 0.5,
    accent: ["#38BDF8", "#0284C7"],
    adjustments: {
      exposure: 12,
      contrast: 16,
      highlights: -18,
      shadows: 26,
      whites: 16,
      blacks: -14,
      temperature: 2,
      vibrance: 24,
      saturation: 6,
      dehaze: 28,
      clarity: 20,
      sharpen: 26,
    },
  },
  {
    id: "warm-luxury",
    name: "Warm Luxury",
    category: "Signature",
    description: "Golden editorial warmth, creamy highlights & rich expensive shadows",
    createdAt: 0.6,
    accent: ["#F59E0B", "#92400E"],
    adjustments: {
      exposure: 8,
      contrast: 18,
      highlights: -20,
      shadows: 16,
      whites: 10,
      blacks: -14,
      temperature: 16,
      tint: 4,
      vibrance: 20,
      saturation: 2,
      dehaze: 20,
      clarity: 14,
      sharpen: 20,
      vignette: 18,
      shadowHue: 30,
      shadowSat: 12,
      highlightHue: 42,
      highlightSat: 20,
      hsl: hslWith({
        orange: { h: -3, s: 8, l: 8 },
        green: { h: -8, s: -10, l: -6 },
      }),
    },
  },
  {
    id: "clean-pop",
    name: "Clean Pop",
    category: "Signature",
    description: "Bright commercial punch with zero haze, crisp whites & vivid colors",
    createdAt: 0.7,
    accent: ["#22C55E", "#14B8A6"],
    adjustments: {
      exposure: 10,
      contrast: 22,
      highlights: -14,
      shadows: 20,
      whites: 18,
      blacks: -16,
      vibrance: 28,
      saturation: 8,
      dehaze: 24,
      clarity: 22,
      sharpen: 28,
    },
  },
  {
    id: "medium-format",
    name: "Medium Format",
    category: "Signature",
    description: "Hasselblad-style tonal roll-off, silky highlights & rich natural depth",
    createdAt: 0.8,
    accent: ["#8B5CF6", "#312E81"],
    adjustments: {
      exposure: 6,
      contrast: 14,
      highlights: -24,
      shadows: 22,
      whites: 12,
      blacks: -12,
      temperature: 5,
      tint: 2,
      vibrance: 18,
      dehaze: 18,
      clarity: 12,
      sharpen: 22,
      vignette: 12,
      curve: {
        rgb: [
          { x: 0, y: 0.02 },
          { x: 0.25, y: 0.22 },
          { x: 0.75, y: 0.8 },
          { x: 1, y: 0.98 },
        ],
        r: [{ x: 0, y: 0 }, { x: 1, y: 1 }],
        g: [{ x: 0, y: 0 }, { x: 1, y: 1 }],
        b: [{ x: 0, y: 0 }, { x: 1, y: 1 }],
      },
    },
  },

  // FILM
  {
    id: "portra-400",
    name: "Portra 400",
    category: "Film",
    description: "Warm skin tones, soft highlights, classic medium-format grain",
    createdAt: 1,
    accent: ["#F59E0B", "#B45309"],
    adjustments: {
      exposure: 8,
      contrast: -6,
      highlights: -18,
      shadows: 18,
      temperature: 14,
      tint: 5,
      vibrance: 16,
      saturation: -6,
      fade: 12,
      grain: 18,
      shadowHue: 38,
      shadowSat: 14,
      highlightHue: 42,
      highlightSat: 18,
      hsl: hslWith({
        orange: { h: -4, s: 12, l: 8 },
        green: { h: -12, s: -22, l: -4 },
        blue: { h: -8, s: -15, l: 4 },
      }),
    },
  },
  {
    id: "kodak-gold",
    name: "Kodak Gold",
    category: "Film",
    description: "Sun-drenched amber highlights and nostalgic saturated greens",
    createdAt: 2,
    accent: ["#FBBF24", "#D97706"],
    adjustments: {
      exposure: 6,
      contrast: 12,
      highlights: -10,
      shadows: 12,
      temperature: 26,
      tint: 4,
      vibrance: 22,
      saturation: 8,
      grain: 22,
      fade: 8,
      highlightHue: 45,
      highlightSat: 26,
      hsl: hslWith({
        yellow: { h: -10, s: 20, l: 5 },
        blue: { h: -12, s: -10, l: -6 },
      }),
    },
  },
  {
    id: "cinestill-800t",
    name: "Cinestill 800T",
    category: "Film",
    description: "Tungsten night look with cool cyan shadows and glowing reds",
    createdAt: 3,
    accent: ["#06B6D4", "#EF4444"],
    adjustments: {
      contrast: 18,
      highlights: 10,
      shadows: 14,
      blacks: -12,
      temperature: -22,
      tint: 8,
      vibrance: 18,
      grain: 28,
      vignette: 24,
      shadowHue: 195,
      shadowSat: 34,
      highlightHue: 14,
      highlightSat: 22,
      hsl: hslWith({
        red: { h: 4, s: 28, l: 6 },
        aqua: { h: -8, s: 22, l: 4 },
      }),
    },
  },
  {
    id: "fuji-superia",
    name: "Fuji Superia",
    category: "Film",
    description: "Crisp emerald greens, cool shadows, punchy street contrast",
    createdAt: 4,
    accent: ["#10B981", "#047857"],
    adjustments: {
      contrast: 14,
      highlights: -12,
      shadows: 10,
      temperature: -6,
      tint: -12,
      vibrance: 14,
      grain: 20,
      fade: 10,
      shadowHue: 160,
      shadowSat: 20,
      hsl: hslWith({
        green: { h: 12, s: 18, l: -6 },
        red: { h: -6, s: 10, l: 0 },
      }),
    },
  },

  // CINEMATIC
  {
    id: "teal-orange",
    name: "Teal & Orange",
    category: "Cinematic",
    description: "Blockbuster color separation with warm skin and deep teal shadows",
    createdAt: 5,
    accent: ["#0EA5E9", "#F97316"],
    adjustments: {
      contrast: 22,
      highlights: -14,
      shadows: 12,
      blacks: -10,
      temperature: 8,
      vibrance: 20,
      clarity: 16,
      vignette: 26,
      shadowHue: 192,
      shadowSat: 36,
      highlightHue: 32,
      highlightSat: 30,
      hsl: hslWith({
        orange: { h: -5, s: 24, l: 6 },
        blue: { h: -22, s: 16, l: -12 },
        aqua: { h: -10, s: 20, l: -8 },
      }),
    },
  },
  {
    id: "nocturne",
    name: "Nocturne",
    category: "Cinematic",
    description: "Deep electric indigo shadows with razor-sharp contrast",
    createdAt: 6,
    accent: ["#7D4AFA", "#312E81"],
    adjustments: {
      exposure: -10,
      contrast: 28,
      highlights: -8,
      shadows: -10,
      blacks: -18,
      temperature: -18,
      tint: 10,
      saturation: -12,
      vibrance: 18,
      clarity: 20,
      vignette: 34,
      shadowHue: 252,
      shadowSat: 34,
      highlightHue: 215,
      highlightSat: 14,
    },
  },
  {
    id: "anamorphic-haze",
    name: "Anamorphic Haze",
    category: "Cinematic",
    description: "Soft lifted blacks, dreamy contrast, subtle violet-amber tint",
    createdAt: 7,
    accent: ["#A855F7", "#EC4899"],
    adjustments: {
      contrast: 6,
      highlights: -22,
      shadows: 24,
      temperature: 6,
      tint: 12,
      fade: 24,
      vignette: 18,
      grain: 14,
      shadowHue: 265,
      shadowSat: 24,
      highlightHue: 38,
      highlightSat: 20,
    },
  },

  // MOODY
  {
    id: "obsidian-matte",
    name: "Obsidian Matte",
    category: "Moody",
    description: "Muted tones, crushed darks with matte finish, editorial darkroom",
    createdAt: 8,
    accent: ["#52525B", "#18181B"],
    adjustments: {
      exposure: -6,
      contrast: 20,
      highlights: -24,
      shadows: -12,
      blacks: -14,
      saturation: -34,
      vibrance: 10,
      clarity: 22,
      fade: 22,
      vignette: 32,
      curve: {
        rgb: [
          { x: 0, y: 0.08 },
          { x: 0.25, y: 0.2 },
          { x: 0.75, y: 0.76 },
          { x: 1, y: 0.94 },
        ],
        r: [{ x: 0, y: 0 }, { x: 1, y: 1 }],
        g: [{ x: 0, y: 0 }, { x: 1, y: 1 }],
        b: [{ x: 0, y: 0 }, { x: 1, y: 1 }],
      },
    },
  },
  {
    id: "nordic-mist",
    name: "Nordic Mist",
    category: "Moody",
    description: "Desaturated slate blues, crisp air, overcast Scandinavian palette",
    createdAt: 9,
    accent: ["#64748B", "#334155"],
    adjustments: {
      contrast: 10,
      highlights: -16,
      shadows: 14,
      temperature: -18,
      saturation: -28,
      vibrance: 8,
      clarity: 16,
      fade: 14,
      shadowHue: 210,
      shadowSat: 22,
      hsl: hslWith({
        green: { h: -18, s: -45, l: -12 },
        yellow: { h: -12, s: -40, l: -6 },
      }),
    },
  },
  {
    id: "deep-forest",
    name: "Deep Forest",
    category: "Moody",
    description: "Rich pine greens, earthy browns, atmospheric shadow depth",
    createdAt: 10,
    accent: ["#15803D", "#14532D"],
    adjustments: {
      exposure: -4,
      contrast: 16,
      highlights: -20,
      shadows: -6,
      temperature: 6,
      saturation: -16,
      clarity: 18,
      vignette: 28,
      hsl: hslWith({
        green: { h: 16, s: -18, l: -22 },
        yellow: { h: -16, s: -26, l: -14 },
        orange: { h: -8, s: 12, l: -6 },
      }),
    },
  },

  // PORTRAIT
  {
    id: "editorial-clean",
    name: "Editorial Clean",
    category: "Portrait",
    description: "Balanced studio light, natural skin luminance, subtle pop",
    createdAt: 11,
    accent: ["#E5E7EB", "#9CA3AF"],
    adjustments: {
      exposure: 6,
      contrast: 10,
      highlights: -14,
      shadows: 16,
      whites: 8,
      temperature: 4,
      vibrance: 12,
      sharpen: 18,
      hsl: hslWith({
        orange: { h: -2, s: -4, l: 10 },
        red: { h: 2, s: -6, l: 4 },
      }),
    },
  },
  {
    id: "golden-hour",
    name: "Golden Hour",
    category: "Portrait",
    description: "Warm sunset glow with luminous highlights and silky contrast",
    createdAt: 12,
    accent: ["#FB923C", "#F43F5E"],
    adjustments: {
      exposure: 8,
      contrast: 8,
      highlights: -12,
      shadows: 20,
      temperature: 30,
      tint: 6,
      vibrance: 20,
      fade: 8,
      highlightHue: 36,
      highlightSat: 32,
      shadowHue: 28,
      shadowSat: 14,
    },
  },
  {
    id: "velvet-skin",
    name: "Velvet Skin",
    category: "Portrait",
    description: "Soft clarity, creamy midtones, gentle pastel warmth",
    createdAt: 13,
    accent: ["#F472B6", "#C084FC"],
    adjustments: {
      exposure: 6,
      contrast: -8,
      highlights: -16,
      shadows: 22,
      temperature: 10,
      tint: 8,
      clarity: -12,
      fade: 14,
      hsl: hslWith({
        orange: { h: -3, s: -8, l: 12 },
      }),
    },
  },

  // VINTAGE
  {
    id: "polaroid-78",
    name: "Polaroid 78",
    category: "Vintage",
    description: "Faded cream highlights, greenish shadows, instant-film nostalgia",
    createdAt: 14,
    accent: ["#D97706", "#65A30D"],
    adjustments: {
      contrast: -10,
      highlights: -18,
      shadows: 18,
      temperature: 18,
      tint: -8,
      saturation: -18,
      fade: 32,
      grain: 30,
      vignette: 26,
      shadowHue: 155,
      shadowSat: 24,
      highlightHue: 48,
      highlightSat: 28,
    },
  },
  {
    id: "warm-fade",
    name: "Warm Fade",
    category: "Vintage",
    description: "Sun-bleached prints with soft sepia haze and low contrast",
    createdAt: 15,
    accent: ["#B45309", "#78350F"],
    adjustments: {
      contrast: -14,
      highlights: -20,
      shadows: 20,
      temperature: 28,
      saturation: -24,
      fade: 36,
      grain: 22,
      shadowHue: 32,
      shadowSat: 26,
      highlightHue: 42,
      highlightSat: 24,
    },
  },
  {
    id: "retro-chromatic",
    name: "Retro Chromatic",
    category: "Vintage",
    description: "70s slide film punch with rich magentas and warm yellows",
    createdAt: 16,
    accent: ["#EC4899", "#F59E0B"],
    adjustments: {
      contrast: 18,
      temperature: 16,
      tint: 14,
      vibrance: 26,
      grain: 24,
      fade: 12,
      vignette: 20,
      hsl: hslWith({
        red: { h: -10, s: 18, l: 4 },
        blue: { h: -16, s: -8, l: -8 },
      }),
    },
  },

  // B&W
  {
    id: "ilford-hp5",
    name: "Ilford HP5",
    category: "B&W",
    description: "Classic 400-speed monochrome with tactile grain and rich midtones",
    createdAt: 17,
    accent: ["#D4D4D8", "#52525B"],
    adjustments: {
      contrast: 22,
      highlights: -10,
      shadows: 10,
      blacks: -12,
      saturation: -100,
      clarity: 20,
      grain: 32,
      fade: 10,
      vignette: 18,
    },
  },
  {
    id: "silver-noir",
    name: "Silver Noir",
    category: "B&W",
    description: "High-contrast dramatic monochrome with deep blacks and crisp whites",
    createdAt: 18,
    accent: ["#FAFAFA", "#09090B"],
    adjustments: {
      contrast: 46,
      highlights: 14,
      shadows: -18,
      whites: 18,
      blacks: -28,
      saturation: -100,
      clarity: 32,
      sharpen: 20,
      vignette: 34,
    },
  },
];

/**
 * Generates rich, photographic-style sample scenes on an offscreen canvas so users
 * can immediately explore presets, curves, and batch editing out of the box.
 */
export function createSamplePhotoDataUrl(
  variant: "alpine" | "studio" | "neon" = "alpine"
): string {
  const w = 1280;
  const h = 854;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;

  if (variant === "alpine") {
    // Sunset alpine lake & mountains
    const sky = ctx.createLinearGradient(0, 0, 0, h * 0.62);
    sky.addColorStop(0, "#1C294A");
    sky.addColorStop(0.38, "#5A4B7C");
    sky.addColorStop(0.72, "#D87A56");
    sky.addColorStop(1, "#F6C270");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    // Sun glow
    const sun = ctx.createRadialGradient(w * 0.68, h * 0.44, 10, w * 0.68, h * 0.44, 340);
    sun.addColorStop(0, "rgba(255, 245, 210, 0.95)");
    sun.addColorStop(0.22, "rgba(255, 198, 120, 0.55)");
    sun.addColorStop(1, "rgba(255, 150, 90, 0)");
    ctx.fillStyle = sun;
    ctx.fillRect(0, 0, w, h);

    // Far mountains
    ctx.fillStyle = "#3A3759";
    ctx.beginPath();
    ctx.moveTo(0, h * 0.62);
    ctx.lineTo(w * 0.14, h * 0.4);
    ctx.lineTo(w * 0.31, h * 0.52);
    ctx.lineTo(w * 0.5, h * 0.34);
    ctx.lineTo(w * 0.67, h * 0.49);
    ctx.lineTo(w * 0.85, h * 0.37);
    ctx.lineTo(w, h * 0.48);
    ctx.lineTo(w, h * 0.68);
    ctx.lineTo(0, h * 0.68);
    ctx.closePath();
    ctx.fill();

    // Mid ridge with warm rim light
    const ridgeGrad = ctx.createLinearGradient(0, h * 0.42, 0, h * 0.72);
    ridgeGrad.addColorStop(0, "#243547");
    ridgeGrad.addColorStop(1, "#16242C");
    ctx.fillStyle = ridgeGrad;
    ctx.beginPath();
    ctx.moveTo(0, h * 0.66);
    ctx.lineTo(w * 0.22, h * 0.46);
    ctx.lineTo(w * 0.44, h * 0.61);
    ctx.lineTo(w * 0.73, h * 0.45);
    ctx.lineTo(w, h * 0.63);
    ctx.lineTo(w, h * 0.72);
    ctx.lineTo(0, h * 0.72);
    ctx.closePath();
    ctx.fill();

    // Lake reflection
    const lake = ctx.createLinearGradient(0, h * 0.65, 0, h);
    lake.addColorStop(0, "#2C4257");
    lake.addColorStop(0.45, "#6E586B");
    lake.addColorStop(1, "#18222B");
    ctx.fillStyle = lake;
    ctx.fillRect(0, h * 0.65, w, h * 0.35);

    // Water shimmer
    ctx.fillStyle = "rgba(255, 210, 140, 0.25)";
    for (let i = 0; i < 28; i++) {
      const y = h * 0.66 + i * 10;
      const rw = 160 - i * 3 + Math.sin(i * 1.9) * 35;
      ctx.fillRect(w * 0.68 - rw / 2, y, rw, 3);
    }

    // Foreground pine silhouettes
    ctx.fillStyle = "#121C18";
    for (let x = 20; x < w; x += 38) {
      const edgeFactor = Math.min(1, Math.abs(x - w * 0.56) / (w * 0.42));
      const treeH = 45 + edgeFactor * 155 + ((x * 37) % 45);
      ctx.beginPath();
      ctx.moveTo(x, h);
      ctx.lineTo(x + 16, h - treeH);
      ctx.lineTo(x + 32, h);
      ctx.closePath();
      ctx.fill();
    }
  } else if (variant === "studio") {
    // Warm architectural editorial still-life (great for testing skin/warm tones & highlights)
    const bg = ctx.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, "#D9C3A8");
    bg.addColorStop(0.55, "#B69374");
    bg.addColorStop(1, "#6C4E3C");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Sunlight beam
    ctx.fillStyle = "rgba(255, 244, 224, 0.35)";
    ctx.beginPath();
    ctx.moveTo(w * 0.15, 0);
    ctx.lineTo(w * 0.58, 0);
    ctx.lineTo(w * 0.88, h);
    ctx.lineTo(w * 0.42, h);
    ctx.closePath();
    ctx.fill();

    // Terracotta arch
    ctx.fillStyle = "#A45A3D";
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.52, 230, Math.PI, 0);
    ctx.lineTo(w * 0.5 + 230, h);
    ctx.lineTo(w * 0.5 - 230, h);
    ctx.closePath();
    ctx.fill();

    // Botanical accent
    ctx.fillStyle = "#2E5238";
    for (let i = 0; i < 6; i++) {
      ctx.save();
      ctx.translate(w * 0.33 + i * 24, h * 0.72 - i * 18);
      ctx.rotate(-0.5 + i * 0.18);
      ctx.beginPath();
      ctx.ellipse(0, 0, 22, 62, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Ceramic sphere
    const sphere = ctx.createRadialGradient(w * 0.56, h * 0.62, 16, w * 0.52, h * 0.68, 150);
    sphere.addColorStop(0, "#FAF2E8");
    sphere.addColorStop(0.55, "#D9B99B");
    sphere.addColorStop(1, "#5F4332");
    ctx.fillStyle = sphere;
    ctx.beginPath();
    ctx.arc(w * 0.52, h * 0.68, 130, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Neon street night scene (great for testing Cinestill / Nocturne / HSL)
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, "#0A0E1F");
    bg.addColorStop(0.55, "#191538");
    bg.addColorStop(1, "#0B0D14");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    const g1 = ctx.createRadialGradient(w * 0.28, h * 0.4, 10, w * 0.28, h * 0.4, 320);
    g1.addColorStop(0, "rgba(6, 182, 212, 0.85)");
    g1.addColorStop(1, "rgba(6, 182, 212, 0)");
    ctx.fillStyle = g1;
    ctx.fillRect(0, 0, w, h);

    const g2 = ctx.createRadialGradient(w * 0.72, h * 0.45, 10, w * 0.72, h * 0.45, 340);
    g2.addColorStop(0, "rgba(236, 72, 153, 0.85)");
    g2.addColorStop(1, "rgba(236, 72, 153, 0)");
    ctx.fillStyle = g2;
    ctx.fillRect(0, 0, w, h);

    // City blocks
    ctx.fillStyle = "#101324";
    ctx.fillRect(w * 0.08, h * 0.22, 180, h * 0.78);
    ctx.fillRect(w * 0.74, h * 0.18, 220, h * 0.82);

    // Neon signs
    ctx.fillStyle = "#22D3EE";
    ctx.fillRect(w * 0.24, h * 0.34, 14, 140);
    ctx.fillStyle = "#F43F5E";
    ctx.fillRect(w * 0.71, h * 0.3, 16, 170);

    // Wet street reflections
    ctx.fillStyle = "rgba(34, 211, 238, 0.22)";
    ctx.fillRect(w * 0.2, h * 0.72, 110, h * 0.28);
    ctx.fillStyle = "rgba(244, 63, 94, 0.22)";
    ctx.fillRect(w * 0.67, h * 0.72, 120, h * 0.28);
  }

  return canvas.toDataURL("image/jpeg", 0.92);
}
