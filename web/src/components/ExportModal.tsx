"use client";

import React, { useState } from "react";
import JSZip from "jszip";
import { Download, FileBox, Layers, Loader2, X } from "lucide-react";
import { ExportFormat, PhotoItem } from "@/types/editor";
import { renderToCanvas } from "@/lib/imageEngine";
import { exportAdjustmentsToCubeLUT } from "@/lib/cubeLut";
import { SliderControl } from "./SliderControl";

interface ExportModalProps {
  open: boolean;
  photos: PhotoItem[];
  activePhoto: PhotoItem | null;
  onClose: () => void;
  onNotify: (msg: string) => void;
}

const FORMATS: { key: ExportFormat; label: string; ext: string }[] = [
  { key: "image/jpeg", label: "JPEG", ext: "jpg" },
  { key: "image/png", label: "PNG", ext: "png" },
  { key: "image/webp", label: "WebP", ext: "webp" },
];

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = url;
  });
}

function renderPhotoToBlob(
  img: HTMLImageElement,
  photo: PhotoItem,
  format: ExportFormat,
  quality: number
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const canvas = document.createElement("canvas");
    renderToCanvas(img, canvas, photo.adjustments); // full native resolution
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error("Failed to encode image"));
      },
      format,
      format === "image/png" ? undefined : quality / 100
    );
  });
}

export function ExportModal({
  open,
  photos,
  activePhoto,
  onClose,
  onNotify,
}: ExportModalProps) {
  const [format, setFormat] = useState<ExportFormat>("image/jpeg");
  const [quality, setQuality] = useState(92);
  const [lutSize, setLutSize] = useState<17 | 33>(17);
  const [exporting, setExporting] = useState(false);
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(
    null
  );

  if (!open || !activePhoto) return null;

  const ext = FORMATS.find((f) => f.key === format)?.ext ?? "jpg";

  const baseName = (name: string) =>
    name.replace(/\.[^.]+$/, "").replace(/[^a-zA-Z0-9_-]/g, "_") || "presety";

  const handleExportSingle = async () => {
    setExporting(true);
    try {
      const img = await loadImage(activePhoto.url);
      const blob = await renderPhotoToBlob(img, activePhoto, format, quality);
      triggerDownload(blob, `${baseName(activePhoto.name)}-presety.${ext}`);
      onNotify(`Exported ${activePhoto.name} (${ext.toUpperCase()})`);
      onClose();
    } catch {
      onNotify("Export failed. Please try again.");
    } finally {
      setExporting(false);
    }
  };

  const handleExportBatchZip = async () => {
    setExporting(true);
    setProgress({ done: 0, total: photos.length });
    try {
      const zip = new JSZip();
      for (let i = 0; i < photos.length; i++) {
        const photo = photos[i];
        const img = await loadImage(photo.url);
        const blob = await renderPhotoToBlob(img, photo, format, quality);
        zip.file(
          `${String(i + 1).padStart(2, "0")}-${baseName(photo.name)}-presety.${ext}`,
          blob
        );
        setProgress({ done: i + 1, total: photos.length });
      }
      const zipBlob = await zip.generateAsync({ type: "blob" });
      triggerDownload(zipBlob, `presety-batch-${photos.length}.zip`);
      onNotify(`Exported ${photos.length} photos to ZIP`);
      onClose();
    } catch {
      onNotify("Batch export failed.");
    } finally {
      setExporting(false);
      setProgress(null);
    }
  };

  const handleExportCube = () => {
    const title = baseName(activePhoto.name);
    const cubeText = exportAdjustmentsToCubeLUT(
      title,
      activePhoto.adjustments,
      lutSize
    );
    const blob = new Blob([cubeText], { type: "text/plain;charset=utf-8" });
    triggerDownload(blob, `${title}-presety-${lutSize}.cube`);
    onNotify(`Exported ${lutSize}³ .cube 3D LUT`);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-2xl bg-[#111114] border border-white/10 p-6 shadow-2xl space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-white">
              Export Full Resolution
            </h2>
            <p className="text-xs text-zinc-400">
              Rendered locally at native pixel dimensions
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={exporting}
            className="p-1.5 rounded-xl text-zinc-400 hover:text-white hover:bg-white/10 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Format */}
        <div className="space-y-2">
          <p className="text-xs font-medium text-zinc-300">Image Format</p>
          <div className="grid grid-cols-3 gap-2">
            {FORMATS.map((f) => (
              <button
                key={f.key}
                type="button"
                onClick={() => setFormat(f.key)}
                className={`py-2.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  format === f.key
                    ? "bg-[#F59E0B] text-[#09090B]"
                    : "bg-[#161619] border border-white/[0.07] text-zinc-300 hover:bg-[#1E1E22]"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {format !== "image/png" && (
          <div className="rounded-xl bg-[#161619] border border-white/[0.06] p-3.5">
            <SliderControl
              label="Quality"
              value={quality}
              min={50}
              max={100}
              defaultValue={92}
              unit="%"
              onChange={setQuality}
            />
          </div>
        )}

        {/* Export Image Actions */}
        <div className="space-y-2.5">
          <button
            type="button"
            disabled={exporting}
            onClick={handleExportSingle}
            className="w-full py-3 px-4 rounded-xl bg-[#F4F4F5] text-[#09090B] font-bold text-sm flex items-center justify-center gap-2 hover:bg-white disabled:opacity-50 transition-colors cursor-pointer"
          >
            {exporting && !progress ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Download className="w-4 h-4" />
            )}
            Export Current Photo (.{ext})
          </button>

          {photos.length > 1 && (
            <button
              type="button"
              disabled={exporting}
              onClick={handleExportBatchZip}
              className="w-full py-3 px-4 rounded-xl bg-[#F59E0B] text-[#09090B] font-bold text-sm flex items-center justify-center gap-2 hover:bg-[#FBBF24] disabled:opacity-50 transition-colors cursor-pointer"
            >
              {progress ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Rendering {progress.done} / {progress.total}...
                </>
              ) : (
                <>
                  <Layers className="w-4 h-4" />
                  Batch Export All {photos.length} Photos (.zip)
                </>
              )}
            </button>
          )}
        </div>

        {/* .cube 3D LUT section */}
        <div className="pt-4 border-t border-white/[0.08] space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-zinc-300">
              Export Color Grade as 3D LUT
            </span>
            <div className="flex items-center gap-1 bg-[#161619] border border-white/[0.06] p-0.5 rounded-lg">
              {([17, 33] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setLutSize(s)}
                  className={`px-2 py-0.5 rounded-md text-[11px] font-mono cursor-pointer ${
                    lutSize === s
                      ? "bg-[#F59E0B] text-[#09090B] font-bold"
                      : "text-zinc-400 hover:text-white"
                  }`}
                >
                  {s}³
                </button>
              ))}
            </div>
          </div>
          <button
            type="button"
            onClick={handleExportCube}
            className="w-full py-2.5 px-4 rounded-lg bg-[#161619] border border-white/[0.08] hover:bg-[#1E1E22] text-zinc-200 text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <FileBox className="w-3.5 h-3.5 text-[#F59E0B]" />
            Download .cube LUT (Lightroom / DaVinci / Premiere)
          </button>
        </div>
      </div>
    </div>
  );
}
