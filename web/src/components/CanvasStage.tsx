"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Columns2,
  Eye,
  ImagePlus,
  Layers,
  Maximize2,
  Sparkles,
  Trash2,
  Upload,
} from "lucide-react";
import { PhotoItem } from "@/types/editor";
import { HistogramData, computeHistogram, renderToCanvas } from "@/lib/imageEngine";

interface CanvasStageProps {
  photos: PhotoItem[];
  activePhoto: PhotoItem | null;
  onSelectPhoto: (id: string) => void;
  onRemovePhoto: (id: string) => void;
  onUploadFiles: (files: FileList | File[]) => void;
  onLoadSample: (variant: "alpine" | "studio" | "neon") => void;
  onApplyToAll: () => void;
  onHistogramChange: (hist: HistogramData) => void;
}

export function CanvasStage({
  photos,
  activePhoto,
  onSelectPhoto,
  onRemovePhoto,
  onUploadFiles,
  onLoadSample,
  onApplyToAll,
  onHistogramChange,
}: CanvasStageProps) {
  const editedCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const originalCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const loadedImageRef = useRef<{ url: string; img: HTMLImageElement } | null>(
    null
  );
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);

  const [compareMode, setCompareMode] = useState(false);
  const [splitPct, setSplitPct] = useState(50);
  const [draggingSplit, setDraggingSplit] = useState(false);
  const [peekingOriginal, setPeekingOriginal] = useState(false);
  const [zoom100, setZoom100] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [renderDims, setRenderDims] = useState<{ w: number; h: number } | null>(
    null
  );

  // Render photo whenever activePhoto or its adjustments change
  useEffect(() => {
    if (!activePhoto) return;
    let cancelled = false;

    const doRender = (img: HTMLImageElement) => {
      if (cancelled) return;
      const editedCanvas = editedCanvasRef.current;
      const originalCanvas = originalCanvasRef.current;
      if (!editedCanvas || !originalCanvas) return;

      renderToCanvas(img, editedCanvas, activePhoto.adjustments, {
        maxDimension: 1280,
      });
      renderToCanvas(img, originalCanvas, activePhoto.adjustments, {
        maxDimension: 1280,
        bypassColor: true,
      });
      setRenderDims({ w: img.naturalWidth, h: img.naturalHeight });
      onHistogramChange(computeHistogram(editedCanvas));
    };

    if (loadedImageRef.current?.url === activePhoto.url) {
      const raf = requestAnimationFrame(() =>
        doRender(loadedImageRef.current!.img)
      );
      return () => {
        cancelled = true;
        cancelAnimationFrame(raf);
      };
    }

    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      loadedImageRef.current = { url: activePhoto.url, img };
      doRender(img);
    };
    img.src = activePhoto.url;

    return () => {
      cancelled = true;
    };
  }, [activePhoto, onHistogramChange]);

  const handleSplitPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingSplit || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const pct = ((e.clientX - rect.left) / rect.width) * 100;
    setSplitPct(Math.min(96, Math.max(4, pct)));
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    if (e.dataTransfer.files?.length) {
      onUploadFiles(e.dataTransfer.files);
    }
  };

  return (
    <div
      className="flex-1 flex flex-col min-w-0 min-h-0 bg-[#0F0F0F] relative"
      onDragOver={(e) => {
        e.preventDefault();
        setDragOver(true);
      }}
      onDragLeave={() => setDragOver(false)}
      onDrop={handleDrop}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(e) => {
          if (e.target.files?.length) {
            onUploadFiles(e.target.files);
            e.target.value = "";
          }
        }}
      />

      {/* Drag-and-drop overlay */}
      {dragOver && (
        <div className="absolute inset-3 z-40 rounded-3xl border-2 border-dashed border-[#7D4AFA] bg-[#0F0F0F]/90 backdrop-blur-sm flex flex-col items-center justify-center gap-3 pointer-events-none">
          <div className="w-14 h-14 rounded-2xl bg-[#7D4AFA]/20 flex items-center justify-center">
            <Upload className="w-7 h-7 text-[#A78BFA]" />
          </div>
          <p className="text-lg font-semibold text-white">
            Drop images to open in Presety
          </p>
          <p className="text-xs text-zinc-400">
            Supports batch import · 100% local processing
          </p>
        </div>
      )}

      {/* Top floating stage toolbar */}
      {activePhoto && (
        <div className="flex items-center justify-between px-4 py-2.5 border-b border-white/[0.06] bg-[#141414]/80 backdrop-blur-sm">
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-xs font-medium text-zinc-200 truncate max-w-[200px]">
              {activePhoto.name}
            </span>
            {renderDims && (
              <span className="text-[11px] font-mono text-zinc-500 px-2 py-0.5 rounded-full bg-white/[0.05]">
                {renderDims.w} × {renderDims.h}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setCompareMode((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition-all ${
                compareMode
                  ? "bg-[#7D4AFA] text-white"
                  : "bg-[#242424] text-zinc-300 hover:text-white hover:bg-[#2E2E2E]"
              }`}
            >
              <Columns2 className="w-3.5 h-3.5" />
              Split
            </button>

            <button
              type="button"
              onPointerDown={() => setPeekingOriginal(true)}
              onPointerUp={() => setPeekingOriginal(false)}
              onPointerLeave={() => setPeekingOriginal(false)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition-all select-none ${
                peekingOriginal
                  ? "bg-[#EAEAEA] text-[#0F0F0F]"
                  : "bg-[#242424] text-zinc-300 hover:text-white hover:bg-[#2E2E2E]"
              }`}
              title="Hold to view original"
            >
              <Eye className="w-3.5 h-3.5" />
              Original
            </button>

            <button
              type="button"
              onClick={() => setZoom100((z) => !z)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition-all ${
                zoom100
                  ? "bg-[#2E2E2E] text-white ring-1 ring-[#7D4AFA]"
                  : "bg-[#242424] text-zinc-300 hover:text-white hover:bg-[#2E2E2E]"
              }`}
              title="Toggle fit / 100% zoom"
            >
              <Maximize2 className="w-3.5 h-3.5" />
              {zoom100 ? "100%" : "Fit"}
            </button>
          </div>
        </div>
      )}

      {/* Main Viewport */}
      <div className="flex-1 flex items-center justify-center p-5 overflow-auto relative min-h-0">
        {!activePhoto ? (
          /* Accomplivo-inspired empty state with signature high-contrast #EAEAEA hero card */
          <div className="max-w-lg w-full space-y-4">
            <div className="rounded-[24px] bg-[#EAEAEA] text-[#0F0F0F] p-7 shadow-2xl">
              <p className="text-xs font-semibold uppercase tracking-widest text-zinc-600 mb-2">
                Local-First Photo Studio
              </p>
              <h1 className="text-3xl font-bold tracking-tight leading-tight mb-2">
                Edit once. Build presets forever.
              </h1>
              <p className="text-sm text-zinc-700 mb-6">
                Drop one or more photos to explore 18 built-in film &amp;
                cinematic looks, dial in HSL &amp; tone curves, and export
                custom presets or <code className="font-mono">.cube</code> LUTs.
              </p>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full py-3.5 px-5 rounded-2xl bg-[#0F0F0F] text-white font-semibold text-sm flex items-center justify-center gap-2 hover:bg-zinc-800 transition-colors cursor-pointer"
              >
                <ImagePlus className="w-4 h-4 text-[#A78BFA]" />
                Choose Photos (Batch Supported)
              </button>
            </div>

            <div className="rounded-2xl bg-[#1C1C1E] border border-white/[0.06] p-4">
              <div className="flex items-center gap-2 text-xs font-medium text-zinc-400 mb-3">
                <Sparkles className="w-3.5 h-3.5 text-[#7D4AFA]" />
                Or start immediately with a sample scene
              </div>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { id: "alpine", label: "Alpine Dusk" },
                    { id: "studio", label: "Warm Studio" },
                    { id: "neon", label: "Neon Night" },
                  ] as const
                ).map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => onLoadSample(s.id)}
                    className="py-2.5 px-3 rounded-xl bg-[#242424] hover:bg-[#2E2E2E] text-xs font-medium text-zinc-200 transition-colors cursor-pointer"
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div
            ref={stageRef}
            onPointerMove={handleSplitPointerMove}
            onPointerUp={() => setDraggingSplit(false)}
            onPointerLeave={() => setDraggingSplit(false)}
            className={`relative rounded-2xl overflow-hidden shadow-2xl ring-1 ring-white/[0.08] select-none ${
              zoom100 ? "" : "max-w-full max-h-full"
            }`}
          >
            {/* Edited output canvas */}
            <canvas
              ref={editedCanvasRef}
              className={`block ${
                zoom100
                  ? "max-w-none"
                  : "max-w-full max-h-[calc(100vh-230px)] w-auto h-auto object-contain"
              }`}
            />

            {/* Original canvas overlay for split compare or hold-to-peek */}
            <canvas
              ref={originalCanvasRef}
              style={
                peekingOriginal
                  ? { clipPath: "inset(0 0 0 0)" }
                  : compareMode
                    ? { clipPath: `inset(0 ${100 - splitPct}% 0 0)` }
                    : { display: "none" }
              }
              className="absolute inset-0 w-full h-full object-contain pointer-events-none"
            />

            {/* Split compare handle */}
            {compareMode && !peekingOriginal && (
              <>
                <div
                  style={{ left: `${splitPct}%` }}
                  className="absolute top-0 bottom-0 w-0.5 bg-white/90 shadow-[0_0_12px_rgba(0,0,0,0.8)] pointer-events-none"
                />
                <div
                  style={{ left: `${splitPct}%` }}
                  onPointerDown={(e) => {
                    e.stopPropagation();
                    setDraggingSplit(true);
                    (e.currentTarget as HTMLDivElement).setPointerCapture(
                      e.pointerId
                    );
                  }}
                  className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-[#EAEAEA] text-[#0F0F0F] shadow-xl flex items-center justify-center cursor-ew-resize ring-2 ring-[#7D4AFA]"
                >
                  <Columns2 className="w-4 h-4" />
                </div>
                <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-black/65 backdrop-blur-md text-[11px] font-medium text-white pointer-events-none">
                  Before
                </span>
                <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-[#7D4AFA]/90 backdrop-blur-md text-[11px] font-medium text-white pointer-events-none">
                  After
                </span>
              </>
            )}

            {peekingOriginal && (
              <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-[#EAEAEA] text-[#0F0F0F] text-[11px] font-semibold shadow">
                Original
              </span>
            )}
          </div>
        )}
      </div>

      {/* Bottom Batch Filmstrip */}
      {photos.length > 0 && (
        <div className="border-t border-white/[0.06] bg-[#141414] px-4 py-2.5 flex items-center gap-3">
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="h-12 px-3 rounded-xl bg-[#242424] hover:bg-[#2E2E2E] text-zinc-200 text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
              title="Add more photos for batch editing"
            >
              <ImagePlus className="w-4 h-4 text-[#A78BFA]" />
              Add
            </button>
            {photos.length > 1 && (
              <button
                type="button"
                onClick={onApplyToAll}
                className="h-12 px-3 rounded-xl bg-[#7D4AFA]/15 hover:bg-[#7D4AFA]/25 text-[#C4B5FD] border border-[#7D4AFA]/30 text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
                title="Copy current adjustments & preset to all photos in batch"
              >
                <Layers className="w-3.5 h-3.5" />
                Sync All ({photos.length})
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 overflow-x-auto py-0.5 flex-1">
            {photos.map((photo) => {
              const isActive = photo.id === activePhoto?.id;
              return (
                <div
                  key={photo.id}
                  onClick={() => onSelectPhoto(photo.id)}
                  className={`group relative h-12 w-16 shrink-0 rounded-xl overflow-hidden cursor-pointer transition-all ${
                    isActive
                      ? "ring-2 ring-[#7D4AFA] scale-[1.03]"
                      : "opacity-65 hover:opacity-100 ring-1 ring-white/10"
                  }`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={photo.url}
                    alt={photo.name}
                    className="w-full h-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onRemovePhoto(photo.id);
                    }}
                    title="Remove photo"
                    className="absolute top-1 right-1 w-4 h-4 rounded-full bg-black/75 text-zinc-200 hover:text-red-400 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity"
                  >
                    <Trash2 className="w-2.5 h-2.5" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
