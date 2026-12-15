import {
  AspectRatio,
  CurvePoint,
  EditAdjustments,
  HSL_CHANNELS,
  ImportedLut,
  createDefaultAdjustments,
} from "@/types/editor";

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const clamp255 = (v: number) => (v < 0 ? 0 : v > 255 ? 255 : v);

/**
 * Monotone cubic Hermite spline LUT builder (Fritsch-Carlson) for smooth tone curves.
 */
export function buildCurveLUT(points: CurvePoint[]): Uint8Array {
  const lut = new Uint8Array(256);
  const sorted = [...points].sort((a, b) => a.x - b.x);

  if (sorted.length < 2) {
    for (let i = 0; i < 256; i++) lut[i] = i;
    return lut;
  }

  const n = sorted.length;
  const xs = sorted.map((p) => p.x);
  const ys = sorted.map((p) => p.y);

  const d: number[] = [];
  for (let i = 0; i < n - 1; i++) {
    const dx = Math.max(1e-5, xs[i + 1] - xs[i]);
    d.push((ys[i + 1] - ys[i]) / dx);
  }

  const m: number[] = new Array(n).fill(0);
  m[0] = d[0];
  m[n - 1] = d[n - 2];
  for (let i = 1; i < n - 1; i++) {
    if (d[i - 1] * d[i] <= 0) {
      m[i] = 0;
    } else {
      m[i] = (d[i - 1] + d[i]) * 0.5;
    }
  }

  // Enforce monotonicity
  for (let i = 0; i < n - 1; i++) {
    if (Math.abs(d[i]) < 1e-6) {
      m[i] = 0;
      m[i + 1] = 0;
    } else {
      const a = m[i] / d[i];
      const b = m[i + 1] / d[i];
      const h = Math.hypot(a, b);
      if (h > 3) {
        const t = 3 / h;
        m[i] = t * a * d[i];
        m[i + 1] = t * b * d[i];
      }
    }
  }

  for (let i = 0; i < 256; i++) {
    const x = i / 255;
    if (x <= xs[0]) {
      lut[i] = Math.round(clamp01(ys[0]) * 255);
      continue;
    }
    if (x >= xs[n - 1]) {
      lut[i] = Math.round(clamp01(ys[n - 1]) * 255);
      continue;
    }
    let seg = 0;
    while (seg < n - 2 && x > xs[seg + 1]) seg++;
    const h = Math.max(1e-5, xs[seg + 1] - xs[seg]);
    const t = (x - xs[seg]) / h;
    const t2 = t * t;
    const t3 = t2 * t;
    const h00 = 2 * t3 - 3 * t2 + 1;
    const h10 = t3 - 2 * t2 + t;
    const h01 = -2 * t3 + 3 * t2;
    const h11 = t3 - t2;
    const y = h00 * ys[seg] + h10 * h * m[seg] + h01 * ys[seg + 1] + h11 * h * m[seg + 1];
    lut[i] = Math.round(clamp01(y) * 255);
  }

  return lut;
}

export interface CompiledColorPipeline {
  adj: EditAdjustments;
  expMult: number;
  contrastFactor: number;
  hasHSL: boolean;
  rgbCurve: Uint8Array;
  rCurve: Uint8Array;
  gCurve: Uint8Array;
  bCurve: Uint8Array;
  hasCurve: boolean;
  shadowTint: [number, number, number];
  highlightTint: [number, number, number];
  lut3d: ImportedLut | null;
  lutMix: number;
}

function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  const hue = ((h % 360) + 360) % 360;
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((hue / 60) % 2) - 1));
  const m = l - c / 2;
  let r = 0,
    g = 0,
    b = 0;
  if (hue < 60) [r, g, b] = [c, x, 0];
  else if (hue < 120) [r, g, b] = [x, c, 0];
  else if (hue < 180) [r, g, b] = [0, c, x];
  else if (hue < 240) [r, g, b] = [0, x, c];
  else if (hue < 300) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];
  return [r + m, g + m, b + m];
}

function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) * 0.5;
  if (max === min) return [0, 0, l];
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = 0;
  if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) * 60;
  else if (max === g) h = ((b - r) / d + 2) * 60;
  else h = ((r - g) / d + 4) * 60;
  return [h, s, l];
}

function isDefaultCurve(pts: CurvePoint[]): boolean {
  return (
    pts.length === 2 &&
    pts[0].x === 0 &&
    pts[0].y === 0 &&
    pts[1].x === 1 &&
    pts[1].y === 1
  );
}

export function compilePipeline(adj: EditAdjustments): CompiledColorPipeline {
  const expMult = Math.pow(2, (adj.exposure / 100) * 2.2);
  const c = adj.contrast / 100;
  const contrastFactor = c >= 0 ? 1 + c * 0.95 : 1 + c * 0.65;

  const hasHSL = HSL_CHANNELS.some(({ key }) => {
    const ch = adj.hsl[key];
    return ch.h !== 0 || ch.s !== 0 || ch.l !== 0;
  });

  const hasCurve =
    !isDefaultCurve(adj.curve.rgb) ||
    !isDefaultCurve(adj.curve.r) ||
    !isDefaultCurve(adj.curve.g) ||
    !isDefaultCurve(adj.curve.b);

  const shadowTint = hslToRgb(adj.shadowHue, 0.75, 0.5);
  const highlightTint = hslToRgb(adj.highlightHue, 0.75, 0.5);

  return {
    adj,
    expMult,
    contrastFactor,
    hasHSL,
    rgbCurve: buildCurveLUT(adj.curve.rgb),
    rCurve: buildCurveLUT(adj.curve.r),
    gCurve: buildCurveLUT(adj.curve.g),
    bCurve: buildCurveLUT(adj.curve.b),
    hasCurve,
    shadowTint,
    highlightTint,
    lut3d: adj.lut ?? null,
    lutMix: clamp01(adj.lutStrength / 100),
  };
}

function sampleLut3D(
  lut: ImportedLut,
  r: number,
  g: number,
  b: number
): [number, number, number] {
  const size = lut.size;
  const maxIdx = size - 1;
  const fr = clamp01(r) * maxIdx;
  const fg = clamp01(g) * maxIdx;
  const fb = clamp01(b) * maxIdx;

  const r0 = Math.floor(fr);
  const g0 = Math.floor(fg);
  const b0 = Math.floor(fb);
  const r1 = Math.min(maxIdx, r0 + 1);
  const g1 = Math.min(maxIdx, g0 + 1);
  const b1 = Math.min(maxIdx, b0 + 1);

  const dr = fr - r0;
  const dg = fg - g0;
  const db = fb - b0;

  const idx = (ri: number, gi: number, bi: number) =>
    (bi * size * size + gi * size + ri) * 3;
  const d = lut.data;

  const i000 = idx(r0, g0, b0);
  const i100 = idx(r1, g0, b0);
  const i010 = idx(r0, g1, b0);
  const i110 = idx(r1, g1, b0);
  const i001 = idx(r0, g0, b1);
  const i101 = idx(r1, g0, b1);
  const i011 = idx(r0, g1, b1);
  const i111 = idx(r1, g1, b1);

  const out: [number, number, number] = [0, 0, 0];
  for (let c = 0; c < 3; c++) {
    const c00 = d[i000 + c] * (1 - dr) + d[i100 + c] * dr;
    const c10 = d[i010 + c] * (1 - dr) + d[i110 + c] * dr;
    const c01 = d[i001 + c] * (1 - dr) + d[i101 + c] * dr;
    const c11 = d[i011 + c] * (1 - dr) + d[i111 + c] * dr;
    const c0 = c00 * (1 - dg) + c10 * dg;
    const c1 = c01 * (1 - dg) + c11 * dg;
    out[c] = c0 * (1 - db) + c1 * db;
  }
  return out;
}

/**
 * Pure per-pixel color pipeline (used by both live renderer and .cube 3D LUT exporter).
 * Inputs & outputs are normalized in [0, 1].
 */
export function evaluateColorPixel(
  rIn: number,
  gIn: number,
  bIn: number,
  pipe: CompiledColorPipeline
): [number, number, number] {
  const { adj } = pipe;
  let r = rIn;
  let g = gIn;
  let b = bIn;

  // 1. Exposure
  if (adj.exposure !== 0) {
    r *= pipe.expMult;
    g *= pipe.expMult;
    b *= pipe.expMult;
  }

  // 2. White Balance (Temperature & Tint)
  if (adj.temperature !== 0 || adj.tint !== 0) {
    const temp = adj.temperature / 100;
    const tint = adj.tint / 100;
    r *= 1 + temp * 0.22 + tint * 0.08;
    g *= 1 - tint * 0.14;
    b *= 1 - temp * 0.22 + tint * 0.08;
  }

  r = clamp01(r);
  g = clamp01(g);
  b = clamp01(b);

  // 3. Tonal Recovery (Highlights, Shadows, Whites, Blacks)
  if (
    adj.highlights !== 0 ||
    adj.shadows !== 0 ||
    adj.whites !== 0 ||
    adj.blacks !== 0
  ) {
    const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    let delta = 0;

    if (adj.shadows !== 0) {
      const shadowMask = Math.pow(1 - lum, 2.1);
      delta += (adj.shadows / 100) * 0.38 * shadowMask;
    }
    if (adj.highlights !== 0) {
      const hiMask = Math.pow(lum, 2.1);
      delta += (adj.highlights / 100) * 0.35 * hiMask;
    }
    if (adj.blacks !== 0) {
      const blackMask = Math.pow(1 - lum, 4.0);
      delta += (adj.blacks / 100) * 0.28 * blackMask;
    }
    if (adj.whites !== 0) {
      const whiteMask = Math.pow(lum, 3.5);
      delta += (adj.whites / 100) * 0.25 * whiteMask;
    }

    r = clamp01(r + delta);
    g = clamp01(g + delta);
    b = clamp01(b + delta);
  }

  // 4. Contrast & Dehaze (cuts flat smartphone haze + adds rich tonal depth)
  if (adj.dehaze !== 0) {
    const dh = adj.dehaze / 100;
    if (dh > 0) {
      // Dark-channel style haze removal: lowers veil, deepens darks, restores richness
      const veil = dh * 0.14;
      const gain = 1 / (1 - veil);
      r = clamp01((r - veil) * gain);
      g = clamp01((g - veil) * gain);
      b = clamp01((b - veil) * gain);
      // Gentle gamma depth + saturation recovery
      const gamma = 1 + dh * 0.22;
      r = Math.pow(r, gamma);
      g = Math.pow(g, gamma);
      b = Math.pow(b, gamma);
      const l = 0.2126 * r + 0.7152 * g + 0.0722 * b;
      const satBoost = 1 + dh * 0.26;
      r = clamp01(l + (r - l) * satBoost);
      g = clamp01(l + (g - l) * satBoost);
      b = clamp01(l + (b - l) * satBoost);
    } else {
      const lift = -dh * 0.16;
      r = clamp01(lift + r * (1 - lift));
      g = clamp01(lift + g * (1 - lift));
      b = clamp01(lift + b * (1 - lift));
    }
  }

  if (adj.contrast !== 0) {
    const f = pipe.contrastFactor;
    r = clamp01((r - 0.5) * f + 0.5);
    g = clamp01((g - 0.5) * f + 0.5);
    b = clamp01((b - 0.5) * f + 0.5);
  }

  // 5. Tone Curves (RGB master + per-channel)
  if (pipe.hasCurve) {
    r = pipe.rCurve[pipe.rgbCurve[Math.round(r * 255)]] / 255;
    g = pipe.gCurve[pipe.rgbCurve[Math.round(g * 255)]] / 255;
    b = pipe.bCurve[pipe.rgbCurve[Math.round(b * 255)]] / 255;
  }

  // 6. Vibrance & Saturation
  if (adj.vibrance !== 0 || adj.saturation !== 0) {
    const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    const maxC = Math.max(r, g, b);
    const minC = Math.min(r, g, b);
    const sat = maxC - minC;
    const vibBoost = (adj.vibrance / 100) * (1 - sat) * 0.85;
    const satMult = Math.max(0, 1 + adj.saturation / 100 + vibBoost);
    r = clamp01(lum + (r - lum) * satMult);
    g = clamp01(lum + (g - lum) * satMult);
    b = clamp01(lum + (b - lum) * satMult);
  }

  // 7. 8-Channel HSL Mixer
  if (pipe.hasHSL) {
    let [h, s, l] = rgbToHsl(r, g, b);
    if (s > 0.01) {
      let dh = 0;
      let ds = 0;
      let dl = 0;
      for (const ch of HSL_CHANNELS) {
        const val = adj.hsl[ch.key];
        if (val.h === 0 && val.s === 0 && val.l === 0) continue;
        let dist = Math.abs(h - ch.centerHue);
        if (dist > 180) dist = 360 - dist;
        const width = 42;
        if (dist < width) {
          const w = 0.5 * (1 + Math.cos((Math.PI * dist) / width));
          dh += val.h * 0.35 * w;
          ds += (val.s / 100) * w;
          dl += (val.l / 100) * 0.35 * w;
        }
      }
      if (dh !== 0 || ds !== 0 || dl !== 0) {
        h = (h + dh + 360) % 360;
        s = clamp01(s * (1 + ds));
        l = clamp01(l + dl * Math.min(1, s * 2.2));
        [r, g, b] = hslToRgb(h, s, l);
      }
    }
  }

  // 8. Split Toning
  if (adj.shadowSat > 0 || adj.highlightSat > 0) {
    const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    if (adj.shadowSat > 0) {
      const sw = Math.pow(1 - lum, 1.8) * (adj.shadowSat / 100) * 0.32;
      r = clamp01(r + (pipe.shadowTint[0] - 0.5) * sw);
      g = clamp01(g + (pipe.shadowTint[1] - 0.5) * sw);
      b = clamp01(b + (pipe.shadowTint[2] - 0.5) * sw);
    }
    if (adj.highlightSat > 0) {
      const hw = Math.pow(lum, 1.8) * (adj.highlightSat / 100) * 0.32;
      r = clamp01(r + (pipe.highlightTint[0] - 0.5) * hw);
      g = clamp01(g + (pipe.highlightTint[1] - 0.5) * hw);
      b = clamp01(b + (pipe.highlightTint[2] - 0.5) * hw);
    }
  }

  // 9. Imported 3D LUT
  if (pipe.lut3d && pipe.lutMix > 0) {
    const [lr, lg, lb] = sampleLut3D(pipe.lut3d, r, g, b);
    const m = pipe.lutMix;
    r = r * (1 - m) + lr * m;
    g = g * (1 - m) + lg * m;
    b = b * (1 - m) + lb * m;
  }

  // 10. Fade (lifted blacks)
  if (adj.fade > 0) {
    const lift = (adj.fade / 100) * 0.22;
    r = lift + r * (1 - lift * 0.85);
    g = lift + g * (1 - lift * 0.85);
    b = lift + b * (1 - lift * 0.85);
  }

  return [clamp01(r), clamp01(g), clamp01(b)];
}

function getTargetAspect(ratio: AspectRatio, origW: number, origH: number): number {
  switch (ratio) {
    case "1:1":
      return 1;
    case "4:5":
      return 4 / 5;
    case "3:2":
      return 3 / 2;
    case "16:9":
      return 16 / 9;
    case "9:16":
      return 9 / 16;
    default:
      return origW / Math.max(1, origH);
  }
}

export interface RenderOptions {
  maxDimension?: number;
  bypassColor?: boolean;
}

/**
 * Renders the source image to targetCanvas with transform + color + spatial effects.
 */
export function renderToCanvas(
  source: HTMLImageElement | HTMLCanvasElement,
  targetCanvas: HTMLCanvasElement,
  adj: EditAdjustments,
  options: RenderOptions = {}
): void {
  const srcW =
    source instanceof HTMLImageElement ? source.naturalWidth : source.width;
  const srcH =
    source instanceof HTMLImageElement ? source.naturalHeight : source.height;
  if (!srcW || !srcH) return;

  const rotated90 = adj.rotate90 === 90 || adj.rotate90 === 270;
  const baseW = rotated90 ? srcH : srcW;
  const baseH = rotated90 ? srcW : srcH;

  // Apply aspect ratio crop centered
  const targetRatio = getTargetAspect(adj.aspectRatio, baseW, baseH);
  const currentRatio = baseW / baseH;
  let cropW = baseW;
  let cropH = baseH;
  if (Math.abs(targetRatio - currentRatio) > 0.005) {
    if (targetRatio > currentRatio) {
      cropH = Math.round(baseW / targetRatio);
    } else {
      cropW = Math.round(baseH * targetRatio);
    }
  }

  // Scale down for live preview if maxDimension specified
  let outW = cropW;
  let outH = cropH;
  if (options.maxDimension && Math.max(outW, outH) > options.maxDimension) {
    const scale = options.maxDimension / Math.max(outW, outH);
    outW = Math.max(1, Math.round(outW * scale));
    outH = Math.max(1, Math.round(outH * scale));
  }

  if (targetCanvas.width !== outW || targetCanvas.height !== outH) {
    targetCanvas.width = outW;
    targetCanvas.height = outH;
  }

  const ctx = targetCanvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return;

  ctx.save();
  ctx.clearRect(0, 0, outW, outH);
  ctx.translate(outW / 2, outH / 2);

  if (adj.flipH) ctx.scale(-1, 1);
  if (adj.flipV) ctx.scale(1, -1);

  const totalRad = ((adj.rotate90 + adj.rotate) * Math.PI) / 180;
  // Auto-zoom slightly when straightening so corners never show empty bars
  const fineRad = Math.abs((adj.rotate * Math.PI) / 180);
  const autoZoom =
    fineRad > 0.001
      ? Math.cos(fineRad) +
        Math.sin(fineRad) * Math.max(outW / outH, outH / outW)
      : 1;

  const drawScale = (outW / cropW) * autoZoom;
  ctx.rotate(totalRad);
  ctx.scale(drawScale, drawScale);
  ctx.drawImage(source, -srcW / 2, -srcH / 2, srcW, srcH);
  ctx.restore();

  if (options.bypassColor) return;

  const imageData = ctx.getImageData(0, 0, outW, outH);
  const data = imageData.data;
  const pipe = compilePipeline(adj);

  const hasVignette = adj.vignette !== 0;
  const hasGrain = adj.grain > 0;
  const vigStrength = adj.vignette / 100;
  const grainAmp = (adj.grain / 100) * 34;

  // Per-pixel color + vignette + grain
  const invW = 2 / outW;
  const invH = 2 / outH;
  let seed = 1337;

  for (let y = 0; y < outH; y++) {
    const ny = y * invH - 1;
    const ny2 = ny * ny;
    for (let x = 0; x < outW; x++) {
      const i = (y * outW + x) * 4;
      let [r, g, b] = evaluateColorPixel(
        data[i] / 255,
        data[i + 1] / 255,
        data[i + 2] / 255,
        pipe
      );

      if (hasVignette) {
        const nx = x * invW - 1;
        const dist2 = nx * nx + ny2;
        const vig = Math.max(0, (dist2 - 0.35) * 0.55);
        const factor =
          vigStrength > 0
            ? 1 - vig * vigStrength * 0.95
            : 1 + vig * -vigStrength * 0.65;
        r = clamp01(r * factor);
        g = clamp01(g * factor);
        b = clamp01(b * factor);
      }

      let r255 = r * 255;
      let g255 = g * 255;
      let b255 = b * 255;

      if (hasGrain) {
        // Fast deterministic LCG noise
        seed = (seed * 1664525 + 1013904223) >>> 0;
        const noise = ((seed / 4294967295) - 0.5) * grainAmp;
        r255 += noise;
        g255 += noise;
        b255 += noise;
      }

      data[i] = clamp255(r255);
      data[i + 1] = clamp255(g255);
      data[i + 2] = clamp255(b255);
    }
  }

  // Clarity / Sharpen fast 3x3 unsharp mask pass
  const detailAmount = (adj.sharpen / 100) * 0.85 + (adj.clarity / 100) * 0.45;
  if (Math.abs(detailAmount) > 0.02 && outW > 3 && outH > 3) {
    const copy = new Uint8ClampedArray(data);
    for (let y = 1; y < outH - 1; y++) {
      for (let x = 1; x < outW - 1; x++) {
        const i = (y * outW + x) * 4;
        for (let c = 0; c < 3; c++) {
          const center = copy[i + c];
          const avg =
            (copy[i - 4 + c] +
              copy[i + 4 + c] +
              copy[i - outW * 4 + c] +
              copy[i + outW * 4 + c]) *
            0.25;
          data[i + c] = clamp255(center + (center - avg) * detailAmount);
        }
      }
    }
  }

  ctx.putImageData(imageData, 0, 0);
}

/**
 * Blends a preset's partial adjustments onto default adjustments using an intensity (0-100).
 * Preserves current geometric transform settings.
 */
export function applyPresetWithIntensity(
  current: EditAdjustments,
  presetPartial: Partial<EditAdjustments>,
  intensity: number
): EditAdjustments {
  const base = createDefaultAdjustments();
  const t = clamp01(intensity / 100);
  const lerp = (a: number, b: number) => Math.round((a + (b - a) * t) * 10) / 10;

  const out = createDefaultAdjustments();
  // Preserve user's crop/rotation/flip
  out.rotate = current.rotate;
  out.rotate90 = current.rotate90;
  out.flipH = current.flipH;
  out.flipV = current.flipV;
  out.aspectRatio = current.aspectRatio;

  const numKeys: (keyof EditAdjustments)[] = [
    "exposure",
    "contrast",
    "highlights",
    "shadows",
    "whites",
    "blacks",
    "temperature",
    "tint",
    "vibrance",
    "saturation",
    "shadowSat",
    "highlightSat",
    "clarity",
    "dehaze",
    "sharpen",
    "vignette",
    "grain",
    "fade",
  ];

  for (const key of numKeys) {
    const targetVal = presetPartial[key];
    if (typeof targetVal === "number") {
      // @ts-expect-error dynamic numeric key assignment
      out[key] = lerp(base[key] as number, targetVal);
    }
  }

  if (typeof presetPartial.shadowHue === "number") {
    out.shadowHue = presetPartial.shadowHue;
  }
  if (typeof presetPartial.highlightHue === "number") {
    out.highlightHue = presetPartial.highlightHue;
  }

  if (presetPartial.hsl) {
    for (const ch of HSL_CHANNELS) {
      const pCh = presetPartial.hsl[ch.key];
      if (pCh) {
        out.hsl[ch.key] = {
          h: lerp(0, pCh.h),
          s: lerp(0, pCh.s),
          l: lerp(0, pCh.l),
        };
      }
    }
  }

  if (presetPartial.curve) {
    const blendPts = (pts?: CurvePoint[]) => {
      if (!pts) return [{ x: 0, y: 0 }, { x: 1, y: 1 }];
      return pts.map((p) => ({
        x: p.x,
        y: clamp01(p.x + (p.y - p.x) * t),
      }));
    };
    out.curve = {
      rgb: blendPts(presetPartial.curve.rgb),
      r: blendPts(presetPartial.curve.r),
      g: blendPts(presetPartial.curve.g),
      b: blendPts(presetPartial.curve.b),
    };
  }

  if (presetPartial.lut) {
    out.lut = presetPartial.lut;
    out.lutStrength = Math.round((presetPartial.lutStrength ?? 100) * t);
  }

  return out;
}

export interface HistogramData {
  r: number[];
  g: number[];
  b: number[];
  l: number[];
}

export function computeHistogram(canvas: HTMLCanvasElement, bins = 64): HistogramData {
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  const r = new Array(bins).fill(0);
  const g = new Array(bins).fill(0);
  const b = new Array(bins).fill(0);
  const l = new Array(bins).fill(0);
  if (!ctx || !canvas.width || !canvas.height) return { r, g, b, l };

  const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const step = Math.max(1, Math.floor((canvas.width * canvas.height) / 12000));
  const scale = (bins - 1) / 255;

  for (let i = 0; i < data.length; i += 4 * step) {
    const rv = data[i];
    const gv = data[i + 1];
    const bv = data[i + 2];
    const lv = 0.2126 * rv + 0.7152 * gv + 0.0722 * bv;
    r[Math.round(rv * scale)]++;
    g[Math.round(gv * scale)]++;
    b[Math.round(bv * scale)]++;
    l[Math.round(lv * scale)]++;
  }

  const maxVal = Math.max(1, ...r, ...g, ...b, ...l);
  return {
    r: r.map((v) => v / maxVal),
    g: g.map((v) => v / maxVal),
    b: b.map((v) => v / maxVal),
    l: l.map((v) => v / maxVal),
  };
}

/**
 * Analyzes an unedited image's tonal range & color balance to compute smart
 * one-click photographic auto-enhancement adjustments.
 */
export function computeAutoEnhance(
  source: HTMLImageElement | HTMLCanvasElement,
  current: EditAdjustments
): EditAdjustments {
  const sample = document.createElement("canvas");
  renderToCanvas(source, sample, current, {
    maxDimension: 220,
    bypassColor: true,
  });
  const ctx = sample.getContext("2d", { willReadFrequently: true });
  const out = createDefaultAdjustments();
  // Preserve transform
  out.rotate = current.rotate;
  out.rotate90 = current.rotate90;
  out.flipH = current.flipH;
  out.flipV = current.flipV;
  out.aspectRatio = current.aspectRatio;

  if (!ctx || !sample.width || !sample.height) return out;

  const { data } = ctx.getImageData(0, 0, sample.width, sample.height);
  const lumHist = new Uint32Array(256);
  let total = 0;
  let sumR = 0;
  let sumG = 0;
  let sumB = 0;
  let sumLum = 0;
  let sumSat = 0;

  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const l = Math.round(0.2126 * r + 0.7152 * g + 0.0722 * b);
    lumHist[l]++;
    sumR += r;
    sumG += g;
    sumB += b;
    sumLum += l;
    sumSat += Math.max(r, g, b) - Math.min(r, g, b);
    total++;
  }
  if (!total) return out;

  // Find 2nd and 98th luminance percentiles
  let acc = 0;
  let p02 = 0;
  let p98 = 255;
  for (let i = 0; i < 256; i++) {
    acc += lumHist[i];
    if (acc >= total * 0.02) {
      p02 = i;
      break;
    }
  }
  acc = 0;
  for (let i = 255; i >= 0; i--) {
    acc += lumHist[i];
    if (acc >= total * 0.02) {
      p98 = i;
      break;
    }
  }

  const avgLum = sumLum / total; // 0-255
  const avgSat = sumSat / total / 255; // 0-1
  const dynRange = p98 - p02;

  // Exposure correction toward balanced ~126 midtone
  out.exposure = Math.round(
    Math.max(-22, Math.min(26, ((124 - avgLum) / 128) * 32))
  );

  // If blacks are lifted/hazy (p02 > 18), apply dehaze + deepen blacks
  if (p02 > 16) {
    out.dehaze = Math.round(Math.min(34, (p02 - 10) * 0.65));
    out.blacks = Math.round(Math.max(-24, -(p02 - 12) * 0.55));
  } else {
    out.dehaze = 12;
    out.blacks = -6;
  }

  // Highlights & whites recovery
  if (p98 > 244) {
    out.highlights = -22;
    out.whites = 4;
  } else if (p98 < 225) {
    out.whites = Math.round(Math.min(26, (235 - p98) * 0.5));
    out.highlights = -8;
  } else {
    out.highlights = -12;
    out.whites = 10;
  }

  // Lift shadows slightly for indoor/portrait clarity
  out.shadows = avgLum < 115 ? 20 : 12;

  // Contrast boost inversely proportional to existing dynamic range
  out.contrast = Math.round(
    Math.max(10, Math.min(28, (230 - dynRange) * 0.22 + 12))
  );

  // Gentle auto white balance (avoid over-correcting warm scenes)
  const avgR = sumR / total;
  const avgG = sumG / total;
  const avgB = sumB / total;
  const tempDiff = (avgB - avgR) / 255; // positive = too cool
  out.temperature = Math.round(Math.max(-14, Math.min(16, tempDiff * 48 + 3)));
  const tintDiff = (avgG - (avgR + avgB) * 0.5) / 255;
  out.tint = Math.round(Math.max(-8, Math.min(10, tintDiff * 35)));

  // Smart vibrance + crisp optical detail
  out.vibrance = avgSat < 0.25 ? 24 : 15;
  out.saturation = 4;
  out.clarity = 16;
  out.sharpen = 22;
  out.vignette = 10;

  return out;
}
