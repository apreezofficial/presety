# presety

tired of buying presets for every unique edit i want, so presety is it — edit your image, explore a curated library of presets, build your own presets, export `.cube` LUTs, and batch-process photos right in your browser.

## Before & After

| Before (Original) | After (Presety) |
| :---: | :---: |
| <img src="./assets/before.jpg" alt="Before editing with Presety" width="360" /> | <img src="./assets/after.jpg" alt="After editing with Presety" width="360" /> |

## Platforms

- **`web/`** — Next.js (App Router, TypeScript, Tailwind CSS) client-side photo editor & preset studio *(implemented)*
- **`ios/`** — Native SwiftUI + Core Image app *(planned)*
- **`android/`** — Native Kotlin + Jetpack Compose app *(planned)*

## Features (Web v1)

- **Full non-destructive adjustment controls** — Light (exposure, contrast, highlights, shadows, whites, blacks), Color (temperature, tint, vibrance, saturation), 8-channel HSL mixer, interactive RGB Tone Curve, Effects (clarity/sharpen, vignette, film grain, fade), and Transform (aspect crop, rotate, straighten, flip)
- **Curated built-in preset library** — Film, Cinematic, Moody, Portrait, Vintage, and B&W presets with live thumbnails, intensity slider, and interactive before/after split comparison
- **Custom preset builder** — Create, tweak, categorize, and persist custom presets locally (`localStorage`), plus import/export presets as JSON or industry-standard `.cube` 3D LUT files
- **Batch editing & high-res export** — Load multiple photos, apply any preset or custom adjustments across your batch, and export full-resolution PNG, JPEG, or WebP files individually or as a single ZIP archive
- **100% local & private** — All image processing runs client-side in your browser; your photos never leave your device

## Getting Started (Web)

```bash
cd web
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## UI Attribution

The initial layout structure was inspired by [**accomplivo**](https://github.com/apreezofficial/accomplivo), evolved into a color-neutral **Leica Darkroom** theme (`#09090B` obsidian canvas, `#161619` machined graphite panels, `#E53935` optical red dot, and `#F59E0B` amber accents) so photos remain the undisputed hero during color grading.
