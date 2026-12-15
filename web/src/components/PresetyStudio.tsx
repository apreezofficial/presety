"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Download,
  Redo2,
  SlidersHorizontal,
  Sparkles,
  Undo2,
  Image as ImageIcon,
} from "lucide-react";
import {
  EditAdjustments,
  PhotoItem,
  Preset,
  PresetCategory,
  cloneAdjustments,
  createDefaultAdjustments,
} from "@/types/editor";
import {
  HistogramData,
  applyPresetWithIntensity,
  computeAutoEnhance,
} from "@/lib/imageEngine";
import { BUILTIN_PRESETS, createSamplePhotoDataUrl } from "@/lib/presets";
import { exportAdjustmentsToCubeLUT, parseCubeLUT } from "@/lib/cubeLut";
import { PresetPanel } from "./PresetPanel";
import { CanvasStage } from "./CanvasStage";
import { AdjustmentPanel } from "./AdjustmentPanel";
import { SavePresetModal } from "./SavePresetModal";
import { ExportModal } from "./ExportModal";
import { GeneratePresetModal } from "./GeneratePresetModal";

const CUSTOM_PRESETS_KEY = "presety_custom_presets_v1";

function downloadTextFile(content: string, filename: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function PresetyStudio() {
  const [photos, setPhotos] = useState<PhotoItem[]>([]);
  const [activePhotoId, setActivePhotoId] = useState<string | null>(null);
  const [customPresets, setCustomPresets] = useState<Preset[]>([]);
  const [histogram, setHistogram] = useState<HistogramData | null>(null);
  const [saveModalOpen, setSaveModalOpen] = useState(false);
  const [generateModalOpen, setGenerateModalOpen] = useState(false);
  const [exportModalOpen, setExportModalOpen] = useState(false);
  const [mobilePane, setMobilePane] = useState<"presets" | "canvas" | "adjust">(
    "canvas"
  );
  const [toast, setToast] = useState<string | null>(null);

  // Simple per-photo undo/redo stack
  const [undoStack, setUndoStack] = useState<EditAdjustments[]>([]);
  const [redoStack, setRedoStack] = useState<EditAdjustments[]>([]);

  const notify = useCallback((msg: string) => {
    setToast(msg);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(t);
  }, [toast]);

  // Load saved custom presets from localStorage
  useEffect(() => {
    try {
      const raw = localStorage.getItem(CUSTOM_PRESETS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Preset[];
        if (Array.isArray(parsed)) setCustomPresets(parsed);
      }
    } catch {
      // Ignore malformed storage
    }
  }, []);

  const persistCustomPresets = useCallback((next: Preset[]) => {
    setCustomPresets(next);
    try {
      localStorage.setItem(CUSTOM_PRESETS_KEY, JSON.stringify(next));
    } catch {
      // Ignore quota errors
    }
  }, []);

  const allPresets = useMemo(
    () => [...customPresets, ...BUILTIN_PRESETS],
    [customPresets]
  );

  const activePhoto = useMemo(
    () => photos.find((p) => p.id === activePhotoId) ?? null,
    [photos, activePhotoId]
  );

  const updateActivePhoto = useCallback(
    (updater: (photo: PhotoItem) => PhotoItem, pushHistory = true) => {
      setPhotos((prev) =>
        prev.map((p) => {
          if (p.id !== activePhotoId) return p;
          if (pushHistory) {
            setUndoStack((u) => [...u.slice(-29), cloneAdjustments(p.adjustments)]);
            setRedoStack([]);
          }
          return updater(p);
        })
      );
    },
    [activePhotoId]
  );

  const handleAdjustmentsChange = useCallback(
    (nextAdj: EditAdjustments) => {
      updateActivePhoto((p) => ({
        ...p,
        adjustments: nextAdj,
      }));
    },
    [updateActivePhoto]
  );

  const handleResetAdjustments = useCallback(() => {
    updateActivePhoto((p) => ({
      ...p,
      adjustments: createDefaultAdjustments(),
      activePresetId: null,
      presetIntensity: 100,
    }));
    notify("Reset all adjustments");
  }, [updateActivePhoto, notify]);

  const handleUndo = useCallback(() => {
    if (!undoStack.length || !activePhoto) return;
    const prevAdj = undoStack[undoStack.length - 1];
    setUndoStack((u) => u.slice(0, -1));
    setRedoStack((r) => [...r, cloneAdjustments(activePhoto.adjustments)]);
    updateActivePhoto((p) => ({ ...p, adjustments: prevAdj }), false);
  }, [undoStack, activePhoto, updateActivePhoto]);

  const handleRedo = useCallback(() => {
    if (!redoStack.length || !activePhoto) return;
    const nextAdj = redoStack[redoStack.length - 1];
    setRedoStack((r) => r.slice(0, -1));
    setUndoStack((u) => [...u, cloneAdjustments(activePhoto.adjustments)]);
    updateActivePhoto((p) => ({ ...p, adjustments: nextAdj }), false);
  }, [redoStack, activePhoto, updateActivePhoto]);

  // Keyboard shortcuts for Undo/Redo
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "z") {
        if (
          document.activeElement?.tagName === "INPUT" ||
          document.activeElement?.tagName === "TEXTAREA"
        ) {
          return;
        }
        e.preventDefault();
        if (e.shiftKey) handleRedo();
        else handleUndo();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleUndo, handleRedo]);

  const handleUploadFiles = useCallback(
    (files: FileList | File[]) => {
      const list = Array.from(files).filter((f) => f.type.startsWith("image/"));
      if (!list.length) return;

      const created: PhotoItem[] = list.map((file) => ({
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        name: file.name,
        url: URL.createObjectURL(file),
        width: 0,
        height: 0,
        adjustments: createDefaultAdjustments(),
        activePresetId: null,
        presetIntensity: 100,
      }));

      setPhotos((prev) => [...prev, ...created]);
      setActivePhotoId((curr) => curr ?? created[0].id);
      setUndoStack([]);
      setRedoStack([]);
      notify(
        created.length === 1
          ? `Loaded ${created[0].name}`
          : `Added ${created.length} photos to batch`
      );
    },
    [notify]
  );

  const handleLoadSample = useCallback(
    (variant: "alpine" | "studio" | "neon") => {
      const url = createSamplePhotoDataUrl(variant);
      const labels = {
        alpine: "alpine-dusk.jpg",
        studio: "warm-studio.jpg",
        neon: "neon-night.jpg",
      };
      const item: PhotoItem = {
        id: `sample-${variant}-${Date.now()}`,
        name: labels[variant],
        url,
        width: 1280,
        height: 854,
        adjustments: createDefaultAdjustments(),
        activePresetId: null,
        presetIntensity: 100,
      };
      setPhotos((prev) => [...prev, item]);
      setActivePhotoId(item.id);
      setUndoStack([]);
      setRedoStack([]);
      notify(`Loaded sample: ${labels[variant]}`);
    },
    [notify]
  );

  const handleSelectPhoto = useCallback((id: string) => {
    setActivePhotoId(id);
    setUndoStack([]);
    setRedoStack([]);
  }, []);

  const handleRemovePhoto = useCallback(
    (id: string) => {
      setPhotos((prev) => {
        const target = prev.find((p) => p.id === id);
        if (target?.url.startsWith("blob:")) URL.revokeObjectURL(target.url);
        const remaining = prev.filter((p) => p.id !== id);
        if (activePhotoId === id) {
          setActivePhotoId(remaining[0]?.id ?? null);
        }
        return remaining;
      });
    },
    [activePhotoId]
  );

  const handleSelectPreset = useCallback(
    (preset: Preset) => {
      updateActivePhoto((p) => ({
        ...p,
        activePresetId: preset.id,
        presetIntensity: 100,
        adjustments: applyPresetWithIntensity(
          p.adjustments,
          preset.adjustments,
          100
        ),
      }));
    },
    [updateActivePhoto]
  );

  const handleAutoEnhance = useCallback(() => {
    if (!activePhoto) return;
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      const enhanced = computeAutoEnhance(img, activePhoto.adjustments);
      updateActivePhoto((p) => ({
        ...p,
        activePresetId: null,
        presetIntensity: 100,
        adjustments: enhanced,
      }));
      notify("Auto-enhanced tone, haze & color balance");
    };
    img.src = activePhoto.url;
  }, [activePhoto, updateActivePhoto, notify]);

  const handlePresetIntensity = useCallback(
    (intensity: number) => {
      if (!activePhoto?.activePresetId) return;
      const preset = allPresets.find((p) => p.id === activePhoto.activePresetId);
      if (!preset) return;
      updateActivePhoto(
        (p) => ({
          ...p,
          presetIntensity: intensity,
          adjustments: applyPresetWithIntensity(
            p.adjustments,
            preset.adjustments,
            intensity
          ),
        }),
        false
      );
    },
    [activePhoto, allPresets, updateActivePhoto]
  );

  const handleApplyToAll = useCallback(() => {
    if (!activePhoto) return;
    setPhotos((prev) =>
      prev.map((p) => ({
        ...p,
        activePresetId: activePhoto.activePresetId,
        presetIntensity: activePhoto.presetIntensity,
        adjustments: {
          ...cloneAdjustments(activePhoto.adjustments),
          // Preserve each photo's own geometric orientation
          rotate: p.adjustments.rotate,
          rotate90: p.adjustments.rotate90,
          flipH: p.adjustments.flipH,
          flipV: p.adjustments.flipV,
        },
      }))
    );
    notify(`Synced current look to all ${photos.length} photos`);
  }, [activePhoto, photos.length, notify]);

  const handleSaveCustomPreset = useCallback(
    (payload: {
      name: string;
      category: Exclude<PresetCategory, "All">;
      description: string;
      accent: [string, string];
    }) => {
      if (!activePhoto) return;
      const savedAdj = cloneAdjustments(activePhoto.adjustments);
      // Do not bake crop/rotation into reusable color presets
      savedAdj.rotate = 0;
      savedAdj.rotate90 = 0;
      savedAdj.flipH = false;
      savedAdj.flipV = false;
      savedAdj.aspectRatio = "original";

      const newPreset: Preset = {
        id: `custom-${Date.now()}`,
        name: payload.name,
        category: payload.category,
        description: payload.description || undefined,
        isCustom: true,
        createdAt: Date.now(),
        accent: payload.accent,
        adjustments: savedAdj,
      };
      persistCustomPresets([newPreset, ...customPresets]);
      updateActivePhoto(
        (p) => ({ ...p, activePresetId: newPreset.id, presetIntensity: 100 }),
        false
      );
      notify(`Saved custom preset "${newPreset.name}"`);
    },
    [activePhoto, customPresets, persistCustomPresets, updateActivePhoto, notify]
  );

  const handleApplyAndSaveGenerated = useCallback(
    (preset: Preset) => {
      persistCustomPresets([preset, ...customPresets]);
      handleSelectPreset(preset);
      notify(`Generated & saved "${preset.name}"`);
    },
    [customPresets, handleSelectPreset, notify, persistCustomPresets]
  );

  const handleDeleteCustomPreset = useCallback(
    (id: string) => {
      persistCustomPresets(customPresets.filter((p) => p.id !== id));
      notify("Deleted custom preset");
    },
    [customPresets, persistCustomPresets, notify]
  );

  const handleExportPresetJson = useCallback(
    (preset: Preset) => {
      const slug = preset.name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
      downloadTextFile(
        JSON.stringify(preset, null, 2),
        `${slug}.presety.json`,
        "application/json"
      );
      notify(`Exported ${preset.name}.presety.json`);
    },
    [notify]
  );

  const handleExportPresetCube = useCallback(
    (preset: Preset) => {
      const fullAdj = applyPresetWithIntensity(
        createDefaultAdjustments(),
        preset.adjustments,
        100
      );
      const cube = exportAdjustmentsToCubeLUT(preset.name, fullAdj, 17);
      const slug = preset.name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
      downloadTextFile(cube, `${slug}.cube`, "text/plain;charset=utf-8");
      notify(`Exported ${preset.name}.cube (3D LUT)`);
    },
    [notify]
  );

  const handleImportPresetFile = useCallback(
    async (file: File) => {
      try {
        const text = await file.text();
        if (file.name.toLowerCase().endsWith(".cube")) {
          const lut = parseCubeLUT(text, file.name);
          const lutPreset: Preset = {
            id: `lut-${Date.now()}`,
            name: lut.name,
            category: "Custom",
            description: `Imported ${lut.size}³ .cube 3D LUT`,
            isCustom: true,
            createdAt: Date.now(),
            accent: ["#7D4AFA", "#06B6D4"],
            adjustments: {
              lut,
              lutStrength: 100,
            },
          };
          persistCustomPresets([lutPreset, ...customPresets]);
          if (activePhoto) {
            handleSelectPreset(lutPreset);
          }
          notify(`Imported .cube LUT "${lut.name}"`);
          return;
        }

        const parsed = JSON.parse(text);
        const list: Partial<Preset>[] = Array.isArray(parsed)
          ? parsed
          : [parsed];
        const imported: Preset[] = list
          .filter((item) => item && typeof item.name === "string" && item.adjustments)
          .map((item, idx) => ({
            id: `imported-${Date.now()}-${idx}`,
            name: item.name!,
            category: (item.category as Exclude<PresetCategory, "All">) || "Custom",
            description: item.description,
            isCustom: true,
            createdAt: Date.now() + idx,
            accent: item.accent ?? ["#7D4AFA", "#4F46E5"],
            adjustments: item.adjustments!,
          }));

        if (!imported.length) {
          throw new Error("No valid preset found in JSON");
        }
        persistCustomPresets([...imported, ...customPresets]);
        if (activePhoto) {
          handleSelectPreset(imported[0]);
        }
        notify(`Imported ${imported.length} preset(s)`);
      } catch (err) {
        notify(
          err instanceof Error ? err.message : "Could not parse imported file"
        );
      }
    },
    [activePhoto, customPresets, handleSelectPreset, notify, persistCustomPresets]
  );

  return (
    <div className="h-screen flex flex-col bg-[#09090B] text-[#F4F4F5] overflow-hidden">
      {/* Top Darkroom Bar */}
      <header className="h-14 shrink-0 px-4 border-b border-white/[0.07] bg-[#0E0E10] flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-full bg-[#E53935] flex items-center justify-center shadow-[0_0_16px_rgba(229,57,53,0.4)]">
            <span className="w-2 h-2 rounded-full bg-white/90" />
          </div>
          <div className="leading-none flex items-center gap-2">
            <span className="text-sm font-bold tracking-tight text-white">
              presety
            </span>
            <span className="text-[10px] font-mono uppercase tracking-widest px-1.5 py-0.5 rounded bg-[#161619] border border-white/[0.07] text-zinc-400">
              darkroom
            </span>
          </div>
        </div>

        {/* Center Undo/Redo */}
        <div className="flex items-center gap-1">
          <button
            type="button"
            disabled={!undoStack.length}
            onClick={handleUndo}
            title="Undo (⌘Z)"
            className="p-2 rounded-xl text-zinc-400 hover:text-white hover:bg-white/[0.06] disabled:opacity-30 transition-colors cursor-pointer"
          >
            <Undo2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            disabled={!redoStack.length}
            onClick={handleRedo}
            title="Redo (⌘⇧Z)"
            className="p-2 rounded-xl text-zinc-400 hover:text-white hover:bg-white/[0.06] disabled:opacity-30 transition-colors cursor-pointer"
          >
            <Redo2 className="w-4 h-4" />
          </button>
        </div>

        {/* Right Primary Actions */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={!activePhoto}
            onClick={() => setSaveModalOpen(true)}
            className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#161619] border border-white/[0.08] hover:bg-[#1E1E22] text-xs font-semibold text-zinc-100 disabled:opacity-35 transition-colors cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#F59E0B]" />
            Save Preset
          </button>
          <button
            type="button"
            disabled={!activePhoto}
            onClick={() => setExportModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#F4F4F5] hover:bg-white text-[#09090B] text-xs font-bold disabled:opacity-35 transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Export{photos.length > 1 ? ` (${photos.length})` : ""}
          </button>
        </div>
      </header>

      {/* Main 3-Pane Desktop / Tabbed Mobile Workspace */}
      <div className="flex-1 flex min-h-0 overflow-hidden">
        <div
          className={`${
            mobilePane === "presets" ? "flex w-full" : "hidden"
          } lg:flex lg:w-auto min-h-0`}
        >
          <PresetPanel
            presets={allPresets}
            activePhotoUrl={activePhoto?.url ?? null}
            activePresetId={activePhoto?.activePresetId ?? null}
            presetIntensity={activePhoto?.presetIntensity ?? 100}
            disabled={!activePhoto}
            onSelectPreset={handleSelectPreset}
            onIntensityChange={handlePresetIntensity}
            onOpenGenerateModal={() => setGenerateModalOpen(true)}
            onAutoEnhance={handleAutoEnhance}
            onOpenSaveModal={() => setSaveModalOpen(true)}
            onDeleteCustomPreset={handleDeleteCustomPreset}
            onExportPresetJson={handleExportPresetJson}
            onExportPresetCube={handleExportPresetCube}
            onImportPresetFile={handleImportPresetFile}
          />
        </div>

        <div
          className={`${
            mobilePane === "canvas" ? "flex" : "hidden"
          } lg:flex flex-1 min-w-0 min-h-0`}
        >
          <CanvasStage
            photos={photos}
            activePhoto={activePhoto}
            onSelectPhoto={handleSelectPhoto}
            onRemovePhoto={handleRemovePhoto}
            onUploadFiles={handleUploadFiles}
            onLoadSample={handleLoadSample}
            onApplyToAll={handleApplyToAll}
            onHistogramChange={setHistogram}
          />
        </div>

        <div
          className={`${
            mobilePane === "adjust" ? "flex w-full" : "hidden"
          } lg:flex lg:w-auto min-h-0`}
        >
          <AdjustmentPanel
            adjustments={activePhoto?.adjustments ?? createDefaultAdjustments()}
            histogram={histogram}
            disabled={!activePhoto}
            onChange={handleAdjustmentsChange}
            onReset={handleResetAdjustments}
          />
        </div>
      </div>

      {/* Mobile Bottom Tab Bar */}
      <nav className="lg:hidden shrink-0 h-14 border-t border-white/[0.07] bg-[#0E0E10] grid grid-cols-3">
        {(
          [
            { key: "presets", label: "Presets", icon: Sparkles },
            { key: "canvas", label: "Canvas", icon: ImageIcon },
            { key: "adjust", label: "Adjust", icon: SlidersHorizontal },
          ] as const
        ).map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            type="button"
            onClick={() => setMobilePane(key)}
            className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium ${
              mobilePane === key ? "text-[#F59E0B]" : "text-zinc-500"
            }`}
          >
            <Icon className="w-4 h-4" />
            {label}
          </button>
        ))}
      </nav>

      {/* Modals */}
      <GeneratePresetModal
        open={generateModalOpen}
        activePhoto={activePhoto}
        onClose={() => setGenerateModalOpen(false)}
        onApplyAndSave={handleApplyAndSaveGenerated}
      />

      <SavePresetModal
        open={saveModalOpen}
        onClose={() => setSaveModalOpen(false)}
        onSave={handleSaveCustomPreset}
      />

      <ExportModal
        open={exportModalOpen}
        photos={photos}
        activePhoto={activePhoto}
        onClose={() => setExportModalOpen(false)}
        onNotify={notify}
      />

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-18 lg:bottom-6 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-full bg-[#161619] border border-[#F59E0B]/40 text-zinc-100 text-xs font-medium shadow-2xl">
          {toast}
        </div>
      )}
    </div>
  );
}
