"use client";

import React, { useState } from "react";
import { Sparkles, X } from "lucide-react";
import { PresetCategory } from "@/types/editor";

const ACCENT_THEMES: [string, string][] = [
  ["#7D4AFA", "#4F46E5"],
  ["#06B6D4", "#3B82F6"],
  ["#F97316", "#EF4444"],
  ["#EC4899", "#A855F7"],
  ["#10B981", "#0D9488"],
  ["#F59E0B", "#EA580C"],
  ["#E4E4E7", "#52525B"],
];

const SAVE_CATEGORIES: Exclude<PresetCategory, "All">[] = [
  "Custom",
  "Film",
  "Cinematic",
  "Moody",
  "Portrait",
  "Vintage",
  "B&W",
];

interface SavePresetModalProps {
  open: boolean;
  onClose: () => void;
  onSave: (payload: {
    name: string;
    category: Exclude<PresetCategory, "All">;
    description: string;
    accent: [string, string];
  }) => void;
}

export function SavePresetModal({
  open,
  onClose,
  onSave,
}: SavePresetModalProps) {
  const [name, setName] = useState("");
  const [category, setCategory] =
    useState<Exclude<PresetCategory, "All">>("Custom");
  const [description, setDescription] = useState("");
  const [accentIdx, setAccentIdx] = useState(0);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    onSave({
      name: trimmed,
      category,
      description: description.trim(),
      accent: ACCENT_THEMES[accentIdx],
    });
    setName("");
    setDescription("");
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-2xl bg-[#111114] border border-white/10 p-6 shadow-2xl">
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2">
            <span className="w-8 h-8 rounded-lg bg-[#F59E0B]/15 text-[#F59E0B] flex items-center justify-center">
              <Sparkles className="w-4 h-4" />
            </span>
            <div>
              <h2 className="text-base font-bold text-white">
                Save Custom Preset
              </h2>
              <p className="text-xs text-zinc-400">
                Stored locally · Exportable as JSON or .cube LUT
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

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-zinc-300">
              Preset Name
            </label>
            <input
              type="text"
              required
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Kyoto Midnight, Warm Film 01"
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#161619] border border-white/10 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:ring-1 focus:ring-[#F59E0B]"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-zinc-300">
              Category
            </label>
            <div className="flex flex-wrap gap-1.5">
              {SAVE_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                    category === cat
                      ? "bg-[#F59E0B] text-[#09090B] font-semibold"
                      : "bg-[#161619] border border-white/[0.06] text-zinc-400 hover:text-white"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-zinc-300">
              Swatch Theme
            </label>
            <div className="flex items-center gap-2">
              {ACCENT_THEMES.map((pair, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setAccentIdx(idx)}
                  className={`h-8 flex-1 rounded-xl transition-transform cursor-pointer ${
                    accentIdx === idx
                      ? "ring-2 ring-white scale-105"
                      : "opacity-70 hover:opacity-100"
                  }`}
                  style={{
                    background: `linear-gradient(135deg, ${pair[0]}, ${pair[1]})`,
                  }}
                />
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-zinc-300">
              Notes (optional)
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Best for golden hour portraits..."
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#161619] border border-white/10 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:ring-1 focus:ring-[#F59E0B]"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-lg bg-[#161619] border border-white/[0.08] text-xs font-semibold text-zinc-300 hover:text-white cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-lg bg-[#F59E0B] text-[#09090B] text-xs font-bold hover:bg-[#FBBF24] transition-colors cursor-pointer"
            >
              Save Preset
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
