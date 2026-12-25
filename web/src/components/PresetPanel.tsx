"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Download,
  FileCode2,
  Plus,
  Search,
  Trash2,
  Upload,
  Wand2,
} from "lucide-react";
import {
  Preset,
  PresetCategory,
  createDefaultAdjustments,
} from "@/types/editor";
import { applyPresetWithIntensity, renderToCanvas } from "@/lib/imageEngine";
import { SliderControl } from "./SliderControl";

const CATEGORIES: PresetCategory[] = [
  "All",
  "Signature",
  "Custom",
  "Film",
  "Cinematic",
  "Moody",
  "Portrait",
  "Vintage",
  "B&W",
];

interface PresetPanelProps {
  presets: Preset[];
  activePhotoUrl: string | null;
  activePresetId: string | null;
  presetIntensity: number;
  disabled?: boolean;
  onSelectPreset: (preset: Preset) => void;
  onIntensityChange: (val: number) => void;
  onOpenGenerateModal: () => void;
  onAutoEnhance: () => void;
  onOpenSaveModal: () => void;
  onDeleteCustomPreset: (id: string) => void;
  onExportPresetJson: (preset: Preset) => void;
  onExportPresetCube: (preset: Preset) => void;
  onImportPresetFile: (file: File) => void;
}

export function PresetPanel({
  presets,
  activePhotoUrl,
  activePresetId,
  presetIntensity,
  disabled,
  onSelectPreset,
  onIntensityChange,
  onOpenGenerateModal,
  onAutoEnhance,
  onOpenSaveModal,
  onDeleteCustomPreset,
  onExportPresetJson,
  onExportPresetCube,
  onImportPresetFile,
}: PresetPanelProps) {
  const [category, setCategory] = useState<PresetCategory>("All");
  const [query, setQuery] = useState("");
  const [thumbs, setThumbs] = useState<Record<string, string>>({});
  const importInputRef = useRef<HTMLInputElement | null>(null);

  // Generate live mini photo thumbnails for every preset whenever the active photo changes
  useEffect(() => {
    if (!activePhotoUrl) {
      setThumbs({});
      return;
    }

    let cancelled = false;
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      if (cancelled) return;
      // Pre-downscale source once so all 26+ preset thumbnails render in milliseconds
      const baseCanvas = document.createElement("canvas");
      const maxDim = 180;
      const scale = Math.min(1, maxDim / Math.max(img.naturalWidth, img.naturalHeight));
      baseCanvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
      baseCanvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
      const bctx = baseCanvas.getContext("2d");
      if (!bctx) return;
      bctx.drawImage(img, 0, 0, baseCanvas.width, baseCanvas.height);

      const workCanvas = document.createElement("canvas");
      const baseAdj = createDefaultAdjustments();
      const nextMap: Record<string, string> = {};

      // Render in small async chunks so the main thread stays buttery smooth
      let index = 0;
      const chunk = () => {
        if (cancelled) return;
        const end = Math.min(presets.length, index + 6);
        for (; index < end; index++) {
          const p = presets[index];
          const adj = applyPresetWithIntensity(baseAdj, p.adjustments, 100);
          renderToCanvas(baseCanvas, workCanvas, adj);
          nextMap[p.id] = workCanvas.toDataURL("image/jpeg", 0.78);
        }
        setThumbs({ ...nextMap });
        if (index < presets.length) {
          requestAnimationFrame(chunk);
        }
      };

      requestAnimationFrame(chunk);
    };
    img.src = activePhotoUrl;

    return () => {
      cancelled = true;
    };
  }, [activePhotoUrl, presets]);

  const filtered = presets.filter((p) => {
    const matchCat =
      category === "All"
        ? true
        : category === "Custom"
          ? Boolean(p.isCustom)
          : p.category === category;
    const matchQuery =
      !query.trim() ||
      p.name.toLowerCase().includes(query.toLowerCase()) ||
      p.category.toLowerCase().includes(query.toLowerCase()) ||
      (p.description?.toLowerCase().includes(query.toLowerCase()) ?? false);
    return matchCat && matchQuery;
  });

  return (
    <aside className="w-full lg:w-[280px] xl:w-[316px] shrink-0 bg-[#0E0E10] max-lg:border-t lg:border-r landscape:max-lg:border-t-0 landscape:max-lg:border-l border-white/[0.07] flex flex-col min-h-0">
      <input
        ref={importInputRef}
        type="file"
        accept=".json,.cube"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) {
            onImportPresetFile(f);
            e.target.value = "";
          }
        }}
      />

      <div className="shrink-0 p-3 grid grid-cols-4 lg:grid-cols-3 landscape:max-lg:grid-cols-2 gap-1.5">
        <button
          type="button"
          disabled={disabled}
          onClick={onOpenGenerateModal}
          className="lg:col-span-3 py-2 pointer-coarse:py-2.5 px-2 rounded-lg bg-[#F59E0B] text-[#09090B] text-xs font-bold flex items-center justify-center gap-1.5 hover:bg-[#FBBF24] disabled:opacity-35 transition-colors cursor-pointer"
        >
          <Wand2 className="w-3.5 h-3.5 max-sm:hidden" />
          Generate
        </button>
        <button
          type="button"
          disabled={disabled}
          onClick={onAutoEnhance}
          className="py-2 pointer-coarse:py-2.5 px-2 rounded-lg bg-[#161619] border border-white/[0.08] text-zinc-200 text-xs font-medium flex items-center justify-center gap-1 hover:bg-[#1E1E22] hover:text-white disabled:opacity-35 transition-colors cursor-pointer"
          title="Balance exposure and color"
        >
          Auto
        </button>
        <button
          type="button"
          disabled={disabled}
          onClick={onOpenSaveModal}
          className="py-2 pointer-coarse:py-2.5 px-2 rounded-lg bg-[#161619] border border-white/[0.08] text-zinc-200 text-xs font-medium flex items-center justify-center gap-1 hover:bg-[#1E1E22] hover:text-white disabled:opacity-35 transition-colors cursor-pointer"
        >
          <Plus className="w-3 h-3 text-[#F59E0B]" />
          Save
        </button>
        <button
          type="button"
          onClick={() => importInputRef.current?.click()}
          className="py-2 pointer-coarse:py-2.5 px-2 rounded-lg bg-[#161619] border border-white/[0.08] text-zinc-200 text-xs font-medium flex items-center justify-center gap-1 hover:bg-[#1E1E22] hover:text-white transition-colors cursor-pointer"
          title="Import a .json preset or .cube LUT"
        >
          <Upload className="w-3 h-3" />
          Import
        </button>
      </div>

      <div className="shrink-0 flex lg:flex-wrap gap-x-1 px-2 pb-1.5 overflow-x-auto no-scrollbar border-b border-white/[0.07]">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            className={`px-1.5 py-1 pointer-coarse:py-2.5 text-xs whitespace-nowrap transition-colors cursor-pointer ${
              category === cat
                ? "text-[#F59E0B] font-semibold"
                : "text-zinc-400 font-medium hover:text-zinc-200"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Active Preset Intensity */}
      {activePresetId && !disabled && (
        <div className="px-4 pt-2.5 pb-1 border-b border-white/[0.07] bg-[#121215]">
          <SliderControl
            label="Intensity"
            value={presetIntensity}
            min={0}
            max={100}
            defaultValue={100}
            unit="%"
            onChange={onIntensityChange}
          />
        </div>
      )}

      {/* Preset Grid with Live Photo Thumbnails */}
      <div className="flex-1 min-h-0 overflow-y-auto px-3 pb-3">
        <div className="lg:sticky top-0 z-10 bg-[#0E0E10] py-3">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search presets..."
              className="w-full pl-8 pr-3 py-2 rounded-lg bg-[#161619] border border-white/[0.07] text-xs pointer-coarse:text-base text-white placeholder:text-zinc-500 focus:outline-none focus:ring-1 focus:ring-[#F59E0B]"
            />
          </div>
        </div>
        {filtered.length === 0 ? (
          <div className="text-center py-10 px-4">
            <p className="text-xs font-medium text-zinc-300 mb-1">
              {category === "Custom"
                ? "No custom presets yet"
                : "No matching presets"}
            </p>
            <p className="text-[11px] text-zinc-500">
              {category === "Custom"
                ? "Adjust a photo, then tap Save."
                : "Try another category or search."}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-3 sm:grid-cols-5 landscape:max-lg:grid-cols-2 lg:grid-cols-2 gap-2.5">
            {filtered.map((preset) => {
              const isActive = preset.id === activePresetId;
              const thumbUrl = thumbs[preset.id];
              return (
                <div
                  key={preset.id}
                  onClick={() => !disabled && onSelectPreset(preset)}
                  title={preset.description ?? preset.name}
                  className={`group relative rounded-xl overflow-hidden bg-[#161619] border transition-all flex flex-col ${
                    disabled
                      ? "opacity-45 cursor-not-allowed border-white/[0.05]"
                      : isActive
                        ? "border-[#F59E0B] ring-1 ring-[#F59E0B] cursor-pointer"
                        : "border-white/[0.07] hover:border-white/25 cursor-pointer"
                  }`}
                >
                  {/* Live photo preview (or gradient swatch when no photo is loaded) */}
                  <div className="relative h-20 w-full bg-[#18181B] overflow-hidden">
                    {thumbUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={thumbUrl}
                        alt={preset.name}
                        className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-105"
                      />
                    ) : (
                      <div
                        className="w-full h-full"
                        style={{
                          background: `linear-gradient(135deg, ${preset.accent[0]}, ${preset.accent[1]})`,
                        }}
                      />
                    )}

                    {/* Shown on hover, and on the selected preset for touch screens */}
                    <div
                      className={`absolute top-1.5 right-1.5 flex items-center gap-1 transition-opacity ${
                        isActive
                          ? ""
                          : "opacity-0 pointer-events-none group-hover:opacity-100 group-hover:pointer-events-auto"
                      }`}
                    >
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onExportPresetJson(preset);
                        }}
                        title="Export preset (.json)"
                        className="p-1.5 pointer-coarse:p-2 rounded-lg bg-black/75 text-zinc-200 hover:text-white"
                      >
                        <FileCode2 className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onExportPresetCube(preset);
                        }}
                        title="Export 3D LUT (.cube)"
                        className="p-1.5 pointer-coarse:p-2 rounded-lg bg-black/75 text-zinc-200 hover:text-[#F59E0B]"
                      >
                        <Download className="w-3 h-3" />
                      </button>
                      {preset.isCustom && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onDeleteCustomPreset(preset.id);
                          }}
                          title="Delete custom preset"
                          className="p-1.5 pointer-coarse:p-2 rounded-lg bg-black/75 text-zinc-200 hover:text-red-400"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Card caption */}
                  <div className="px-2.5 py-2">
                    <p
                      className={`text-xs font-medium truncate ${
                        isActive ? "text-[#FBBF24]" : "text-white"
                      }`}
                    >
                      {preset.name}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </aside>
  );
}
