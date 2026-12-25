"use client";

import React, { useState } from "react";
import {
  Activity,
  Crop,
  FlipHorizontal2,
  FlipVertical2,
  Palette,
  RotateCcw,
  RotateCw,
  SlidersHorizontal,
  Sparkles,
  Sun,
  X,
} from "lucide-react";
import {
  AspectRatio,
  EditAdjustments,
  HSL_CHANNELS,
  HSLChannelKey,
} from "@/types/editor";
import { HistogramData } from "@/lib/imageEngine";
import { Histogram } from "./Histogram";
import { SliderControl } from "./SliderControl";
import { ToneCurveEditor } from "./ToneCurveEditor";

type AdjustTab = "light" | "color" | "hsl" | "curve" | "effects" | "transform";

const TABS: { key: AdjustTab; label: string; icon: React.ReactNode }[] = [
  { key: "light", label: "Light", icon: <Sun className="w-3.5 h-3.5" /> },
  { key: "color", label: "Color", icon: <Palette className="w-3.5 h-3.5" /> },
  {
    key: "hsl",
    label: "HSL",
    icon: <SlidersHorizontal className="w-3.5 h-3.5" />,
  },
  { key: "curve", label: "Curve", icon: <Activity className="w-3.5 h-3.5" /> },
  {
    key: "effects",
    label: "Effects",
    icon: <Sparkles className="w-3.5 h-3.5" />,
  },
  { key: "transform", label: "Crop", icon: <Crop className="w-3.5 h-3.5" /> },
];

const ASPECT_RATIOS: { key: AspectRatio; label: string }[] = [
  { key: "original", label: "Original" },
  { key: "1:1", label: "1:1" },
  { key: "4:5", label: "4:5" },
  { key: "3:2", label: "3:2" },
  { key: "16:9", label: "16:9" },
  { key: "9:16", label: "9:16" },
];

interface AdjustmentPanelProps {
  adjustments: EditAdjustments;
  histogram: HistogramData | null;
  disabled?: boolean;
  onChange: (next: EditAdjustments) => void;
  onReset: () => void;
}

export function AdjustmentPanel({
  adjustments,
  histogram,
  disabled,
  onChange,
  onReset,
}: AdjustmentPanelProps) {
  const [activeTab, setActiveTab] = useState<AdjustTab>("light");
  const [activeHsl, setActiveHsl] = useState<HSLChannelKey>("red");

  const setField = <K extends keyof EditAdjustments>(
    key: K,
    val: EditAdjustments[K]
  ) => {
    onChange({ ...adjustments, [key]: val });
  };

  const setHslField = (
    channel: HSLChannelKey,
    prop: "h" | "s" | "l",
    val: number
  ) => {
    onChange({
      ...adjustments,
      hsl: {
        ...adjustments.hsl,
        [channel]: {
          ...adjustments.hsl[channel],
          [prop]: val,
        },
      },
    });
  };

  return (
    <aside className="w-full lg:w-[300px] xl:w-[340px] shrink-0 bg-[#0E0E10] max-lg:border-t lg:border-l landscape:max-lg:border-t-0 landscape:max-lg:border-l border-white/[0.07] flex flex-col min-h-0">
      {/* Header */}
      <div className="px-4 py-3 border-b border-white/[0.07] hidden lg:flex items-center justify-between">
        <span className="text-xs font-semibold text-zinc-200">
          Adjust
        </span>
        <button
          type="button"
          disabled={disabled}
          onClick={onReset}
          className="inline-flex items-center gap-1 text-xs text-zinc-400 hover:text-white disabled:opacity-40 transition-colors cursor-pointer"
        >
          <RotateCcw className="w-3 h-3" />
          Reset
        </button>
      </div>

      <div
        className={`shrink-0 flex items-center gap-1 px-3 py-2 lg:px-4 lg:py-3 border-b border-white/[0.07] ${
          disabled ? "opacity-45 pointer-events-none" : ""
        }`}
      >
        <div className="flex-1 min-w-0 flex lg:grid lg:grid-cols-3 gap-0.5 lg:gap-1 overflow-x-auto no-scrollbar">
          {TABS.map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setActiveTab(t.key)}
              className={`flex items-center justify-center max-lg:flex-1 gap-1.5 py-2 pointer-coarse:py-2.5 px-2 max-[359px]:px-1 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                activeTab === t.key
                  ? "bg-[#F59E0B] text-[#09090B] font-semibold shadow-sm"
                  : "text-zinc-400 hover:text-zinc-200 hover:bg-white/[0.04]"
              }`}
            >
              <span className="max-lg:hidden">{t.icon}</span>
              {t.label}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={onReset}
          aria-label="Reset all adjustments"
          className="lg:hidden shrink-0 p-2.5 text-zinc-400 hover:text-white cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
      </div>

      <div
        className={`flex-1 min-h-0 overflow-y-auto p-3 lg:p-4 space-y-3 lg:space-y-4 ${
          disabled ? "opacity-45 pointer-events-none" : ""
        }`}
      >
        <div className="max-lg:hidden">
          <Histogram data={histogram} />
        </div>

        {/* Light */}
        {activeTab === "light" && (
          <div className="rounded-xl bg-[#161619] border border-white/[0.06] p-4 space-y-2">
            <SliderControl
              label="Exposure"
              value={adjustments.exposure}
              onChange={(v) => setField("exposure", v)}
            />
            <SliderControl
              label="Contrast"
              value={adjustments.contrast}
              onChange={(v) => setField("contrast", v)}
            />
            <SliderControl
              label="Highlights"
              value={adjustments.highlights}
              onChange={(v) => setField("highlights", v)}
            />
            <SliderControl
              label="Shadows"
              value={adjustments.shadows}
              onChange={(v) => setField("shadows", v)}
            />
            <SliderControl
              label="Whites"
              value={adjustments.whites}
              onChange={(v) => setField("whites", v)}
            />
            <SliderControl
              label="Blacks"
              value={adjustments.blacks}
              onChange={(v) => setField("blacks", v)}
            />
          </div>
        )}

        {/* Color + Split Toning + LUT */}
        {activeTab === "color" && (
          <div className="space-y-4">
            <div className="rounded-xl bg-[#161619] border border-white/[0.06] p-4 space-y-2">
              <SliderControl
                label="Temperature"
                value={adjustments.temperature}
                trackGradient="linear-gradient(to right, #38BDF8, #52525B 50%, #F59E0B)"
                onChange={(v) => setField("temperature", v)}
              />
              <SliderControl
                label="Tint"
                value={adjustments.tint}
                trackGradient="linear-gradient(to right, #22C55E, #52525B 50%, #EC4899)"
                onChange={(v) => setField("tint", v)}
              />
              <SliderControl
                label="Vibrance"
                value={adjustments.vibrance}
                onChange={(v) => setField("vibrance", v)}
              />
              <SliderControl
                label="Saturation"
                value={adjustments.saturation}
                onChange={(v) => setField("saturation", v)}
              />
            </div>

            <div className="rounded-xl bg-[#161619] border border-white/[0.06] p-4 space-y-2">
              <p className="text-xs font-medium text-zinc-400">
                Split toning
              </p>
              <SliderControl
                label="Shadow Hue"
                value={adjustments.shadowHue}
                min={0}
                max={360}
                defaultValue={220}
                unit="°"
                trackGradient="linear-gradient(to right, #EF4444, #EAB308, #22C55E, #06B6D4, #3B82F6, #A855F7, #EF4444)"
                onChange={(v) => setField("shadowHue", v)}
              />
              <SliderControl
                label="Shadow Tint"
                value={adjustments.shadowSat}
                min={0}
                max={100}
                defaultValue={0}
                unit="%"
                onChange={(v) => setField("shadowSat", v)}
              />
              <SliderControl
                label="Highlight Hue"
                value={adjustments.highlightHue}
                min={0}
                max={360}
                defaultValue={40}
                unit="°"
                trackGradient="linear-gradient(to right, #EF4444, #EAB308, #22C55E, #06B6D4, #3B82F6, #A855F7, #EF4444)"
                onChange={(v) => setField("highlightHue", v)}
              />
              <SliderControl
                label="Highlight Tint"
                value={adjustments.highlightSat}
                min={0}
                max={100}
                defaultValue={0}
                unit="%"
                onChange={(v) => setField("highlightSat", v)}
              />
            </div>

            {adjustments.lut && (
              <div className="rounded-xl bg-[#161619] border border-[#F59E0B]/40 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold text-white">
                      {adjustments.lut.name}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setField("lut", null)}
                    className="p-1 rounded-lg text-zinc-400 hover:text-white hover:bg-white/10"
                    title="Remove LUT"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
                <SliderControl
                  label="LUT Strength"
                  value={adjustments.lutStrength}
                  min={0}
                  max={100}
                  defaultValue={100}
                  unit="%"
                  onChange={(v) => setField("lutStrength", v)}
                />
              </div>
            )}
          </div>
        )}

        {/* HSL */}
        {activeTab === "hsl" && (
          <div className="rounded-xl bg-[#161619] border border-white/[0.06] p-4 space-y-2">
            <div className="flex items-center justify-between flex-wrap gap-1.5">
              {HSL_CHANNELS.map((ch) => {
                const isSelected = activeHsl === ch.key;
                const val = adjustments.hsl[ch.key];
                const touched = val.h !== 0 || val.s !== 0 || val.l !== 0;
                return (
                  <button
                    key={ch.key}
                    type="button"
                    onClick={() => setActiveHsl(ch.key)}
                    title={ch.label}
                    className={`w-7 h-7 pointer-coarse:w-8 pointer-coarse:h-8 rounded-full flex items-center justify-center transition-transform cursor-pointer ${
                      isSelected
                        ? "ring-2 ring-white scale-110"
                        : "opacity-75 hover:opacity-100"
                    }`}
                    style={{ backgroundColor: ch.swatch }}
                  >
                    {touched && (
                      <span className="w-1.5 h-1.5 rounded-full bg-black/70" />
                    )}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between pt-1">
              <span className="text-xs font-semibold text-white">
                {HSL_CHANNELS.find((c) => c.key === activeHsl)?.label}
              </span>
              <button
                type="button"
                onClick={() =>
                  onChange({
                    ...adjustments,
                    hsl: {
                      ...adjustments.hsl,
                      [activeHsl]: { h: 0, s: 0, l: 0 },
                    },
                  })
                }
                className="text-[11px] text-zinc-400 hover:text-white"
              >
                Reset
              </button>
            </div>

            <SliderControl
              label="Hue"
              value={adjustments.hsl[activeHsl].h}
              onChange={(v) => setHslField(activeHsl, "h", v)}
            />
            <SliderControl
              label="Saturation"
              value={adjustments.hsl[activeHsl].s}
              onChange={(v) => setHslField(activeHsl, "s", v)}
            />
            <SliderControl
              label="Luminance"
              value={adjustments.hsl[activeHsl].l}
              onChange={(v) => setHslField(activeHsl, "l", v)}
            />
          </div>
        )}

        {/* Tone Curve */}
        {activeTab === "curve" && (
          <div className="rounded-xl bg-[#161619] border border-white/[0.06] p-4">
            <ToneCurveEditor
              curve={adjustments.curve}
              onChange={(next) => setField("curve", next)}
            />
          </div>
        )}

        {/* Effects */}
        {activeTab === "effects" && (
          <div className="rounded-xl bg-[#161619] border border-white/[0.06] p-4 space-y-2">
            <SliderControl
              label="Dehaze"
              value={adjustments.dehaze}
              onChange={(v) => setField("dehaze", v)}
            />
            <SliderControl
              label="Clarity"
              value={adjustments.clarity}
              onChange={(v) => setField("clarity", v)}
            />
            <SliderControl
              label="Sharpen"
              value={adjustments.sharpen}
              min={0}
              max={100}
              defaultValue={0}
              onChange={(v) => setField("sharpen", v)}
            />
            <SliderControl
              label="Vignette"
              value={adjustments.vignette}
              onChange={(v) => setField("vignette", v)}
            />
            <SliderControl
              label="Film Grain"
              value={adjustments.grain}
              min={0}
              max={100}
              defaultValue={0}
              onChange={(v) => setField("grain", v)}
            />
            <SliderControl
              label="Fade"
              value={adjustments.fade}
              min={0}
              max={100}
              defaultValue={0}
              onChange={(v) => setField("fade", v)}
            />
          </div>
        )}

        {/* Transform / Crop */}
        {activeTab === "transform" && (
          <div className="rounded-xl bg-[#161619] border border-white/[0.06] p-4 space-y-5">
            <div className="space-y-2">
              <p className="text-xs font-medium text-zinc-400">
                Aspect ratio
              </p>
              <div className="grid grid-cols-3 gap-1.5">
                {ASPECT_RATIOS.map((ar) => (
                  <button
                    key={ar.key}
                    type="button"
                    onClick={() => setField("aspectRatio", ar.key)}
                    className={`py-2 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                      adjustments.aspectRatio === ar.key
                        ? "bg-[#F59E0B] text-[#09090B] font-semibold"
                        : "bg-[#0E0E10] text-zinc-300 border border-white/[0.06] hover:bg-[#1E1E22]"
                    }`}
                  >
                    {ar.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-medium text-zinc-400">
                Orientation
              </p>
              <div className="grid grid-cols-4 gap-1.5">
                <button
                  type="button"
                  onClick={() =>
                    setField(
                      "rotate90",
                      ((adjustments.rotate90 + 270) % 360) as 0 | 90 | 180 | 270
                    )
                  }
                  className="py-2.5 rounded-lg bg-[#0E0E10] border border-white/[0.06] hover:bg-[#1E1E22] text-zinc-200 flex items-center justify-center cursor-pointer"
                  title="Rotate 90° Left"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setField(
                      "rotate90",
                      ((adjustments.rotate90 + 90) % 360) as 0 | 90 | 180 | 270
                    )
                  }
                  className="py-2.5 rounded-lg bg-[#0E0E10] border border-white/[0.06] hover:bg-[#1E1E22] text-zinc-200 flex items-center justify-center cursor-pointer"
                  title="Rotate 90° Right"
                >
                  <RotateCw className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setField("flipH", !adjustments.flipH)}
                  className={`py-2.5 rounded-lg flex items-center justify-center cursor-pointer ${
                    adjustments.flipH
                      ? "bg-[#F59E0B] text-[#09090B]"
                      : "bg-[#0E0E10] border border-white/[0.06] hover:bg-[#1E1E22] text-zinc-200"
                  }`}
                  title="Flip Horizontal"
                >
                  <FlipHorizontal2 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setField("flipV", !adjustments.flipV)}
                  className={`py-2.5 rounded-lg flex items-center justify-center cursor-pointer ${
                    adjustments.flipV
                      ? "bg-[#F59E0B] text-[#09090B]"
                      : "bg-[#0E0E10] border border-white/[0.06] hover:bg-[#1E1E22] text-zinc-200"
                  }`}
                  title="Flip Vertical"
                >
                  <FlipVertical2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            <SliderControl
              label="Straighten"
              value={adjustments.rotate}
              min={-45}
              max={45}
              step={0.5}
              defaultValue={0}
              unit="°"
              onChange={(v) => setField("rotate", v)}
            />
          </div>
        )}
      </div>
    </aside>
  );
}
