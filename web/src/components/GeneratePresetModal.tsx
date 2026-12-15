"use client";

import React, { useEffect, useState } from "react";
import { Check, Sparkles, Wand2, X } from "lucide-react";
import { PhotoItem, Preset } from "@/types/editor";
import {
  GeneratedPresetCandidate,
  generatePresetFromPrompt,
  generatePresetsForPhoto,
} from "@/lib/presetGenerator";
import { applyPresetWithIntensity, renderToCanvas } from "@/lib/imageEngine";
import { createDefaultAdjustments } from "@/types/editor";

interface GeneratePresetModalProps {
  open: boolean;
  activePhoto: PhotoItem | null;
  onClose: () => void;
  onApplyAndSave: (preset: Preset) => void;
}

const QUICK_PROMPTS = [
  "Radiant warm skin, crisp studio portrait",
  "Vibrant celebration, rich deep colors",
  "Clean bright editorial magazine",
  "Moody cinematic film glow",
];

export function GeneratePresetModal({
  open,
  activePhoto,
  onClose,
  onApplyAndSave,
}: GeneratePresetModalProps) {
  const [candidates, setCandidates] = useState<GeneratedPresetCandidate[]>([]);
  const [thumbs, setThumbs] = useState<Record<string, string>>({});
  const [prompt, setPrompt] = useState("");
  const [sourceImg, setSourceImg] = useState<HTMLImageElement | null>(null);

  useEffect(() => {
    if (!open || !activePhoto) return;
    let cancelled = false;

    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      if (cancelled) return;
      setSourceImg(img);
      const generated = generatePresetsForPhoto(img, activePhoto.adjustments);
      setCandidates(generated);

      // Render crisp preview thumbnails for each generated preset
      const baseCanvas = document.createElement("canvas");
      const maxDim = 280;
      const scale = Math.min(1, maxDim / Math.max(img.naturalWidth, img.naturalHeight));
      baseCanvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
      baseCanvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
      const bctx = baseCanvas.getContext("2d");
      if (!bctx) return;
      bctx.drawImage(img, 0, 0, baseCanvas.width, baseCanvas.height);

      const work = document.createElement("canvas");
      const baseAdj = createDefaultAdjustments();
      const map: Record<string, string> = {};
      for (const c of generated) {
        const adj = applyPresetWithIntensity(baseAdj, c.preset.adjustments, 100);
        renderToCanvas(baseCanvas, work, adj);
        map[c.preset.id] = work.toDataURL("image/jpeg", 0.85);
      }
      setThumbs(map);
    };
    img.src = activePhoto.url;

    return () => {
      cancelled = true;
    };
  }, [open, activePhoto]);

  if (!open || !activePhoto) return null;

  const handlePromptGenerate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) return;
    const preset = generatePresetFromPrompt(
      prompt,
      sourceImg,
      activePhoto.adjustments
    );
    onApplyAndSave(preset);
    setPrompt("");
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-2xl rounded-2xl bg-[#111114] border border-white/10 p-6 shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-xl bg-[#F59E0B] text-[#09090B] flex items-center justify-center shadow-[0_0_20px_rgba(245,158,11,0.3)]">
              <Wand2 className="w-4 h-4" />
            </span>
            <div>
              <h2 className="text-base font-bold text-white">
                Generate Preset for This Photo
              </h2>
              <p className="text-xs text-zinc-400">
                Calibrated to your photo&apos;s exact lighting, haze &amp; colors — click any look to apply &amp; save
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl text-zinc-400 hover:text-white hover:bg-white/10 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* 4 Tailored Live-Preview Candidates */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {candidates.map(({ preset, reason }) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => {
                onApplyAndSave(preset);
                onClose();
              }}
              className="group text-left rounded-xl overflow-hidden bg-[#161619] border border-white/[0.08] hover:border-[#F59E0B] transition-all cursor-pointer flex flex-col"
            >
              <div className="relative h-36 w-full bg-[#0B0B0D] overflow-hidden">
                {thumbs[preset.id] && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={thumbs[preset.id]}
                    alt={preset.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                  />
                )}
                <span className="absolute bottom-2 right-2 px-2.5 py-1 rounded-full bg-[#F59E0B] text-[#09090B] text-[11px] font-bold opacity-0 group-hover:opacity-100 transition-opacity inline-flex items-center gap-1 shadow">
                  <Check className="w-3 h-3" />
                  Apply &amp; Save
                </span>
              </div>
              <div className="p-3 space-y-0.5">
                <p className="text-xs font-bold text-white">{preset.name}</p>
                <p className="text-[11px] text-zinc-400 leading-snug">
                  {reason}
                </p>
              </div>
            </button>
          ))}
        </div>

        {/* Custom Vibe Prompt Generator */}
        <div className="pt-4 border-t border-white/[0.08] space-y-2.5">
          <p className="text-xs font-semibold text-zinc-200 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-[#F59E0B]" />
            Or describe the vibe you want
          </p>
          <form onSubmit={handlePromptGenerate} className="flex gap-2">
            <input
              type="text"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="e.g. warm glowing skin, crisp indoor portrait, rich colors..."
              className="flex-1 px-3.5 py-2.5 rounded-lg bg-[#161619] border border-white/10 text-xs text-white placeholder:text-zinc-500 focus:outline-none focus:ring-1 focus:ring-[#F59E0B]"
            />
            <button
              type="submit"
              disabled={!prompt.trim()}
              className="px-4 py-2.5 rounded-lg bg-[#F59E0B] hover:bg-[#FBBF24] text-[#09090B] text-xs font-bold disabled:opacity-40 transition-colors cursor-pointer shrink-0"
            >
              Generate
            </button>
          </form>
          <div className="flex flex-wrap gap-1.5">
            {QUICK_PROMPTS.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => setPrompt(q)}
                className="px-2.5 py-1 rounded-md bg-[#161619] border border-white/[0.06] hover:bg-[#1E1E22] text-[11px] text-zinc-400 hover:text-zinc-200 transition-colors cursor-pointer"
              >
                {q}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
