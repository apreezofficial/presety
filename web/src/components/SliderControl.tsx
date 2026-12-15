"use client";

import React from "react";

interface SliderControlProps {
  label: string;
  value: number;
  min?: number;
  max?: number;
  step?: number;
  defaultValue?: number;
  unit?: string;
  trackGradient?: string;
  onChange: (value: number) => void;
}

export function SliderControl({
  label,
  value,
  min = -100,
  max = 100,
  step = 1,
  defaultValue = 0,
  unit = "",
  trackGradient,
  onChange,
}: SliderControlProps) {
  const isModified = value !== defaultValue;
  const pct = ((value - min) / (max - min)) * 100;

  const background = trackGradient
    ? trackGradient
    : min < 0
      ? (() => {
          const zeroPct = ((0 - min) / (max - min)) * 100;
          const start = Math.min(zeroPct, pct);
          const end = Math.max(zeroPct, pct);
          return `linear-gradient(to right, rgba(255,255,255,0.12) 0%, rgba(255,255,255,0.12) ${start}%, #7D4AFA ${start}%, #7D4AFA ${end}%, rgba(255,255,255,0.12) ${end}%, rgba(255,255,255,0.12) 100%)`;
        })()
      : `linear-gradient(to right, #7D4AFA 0%, #7D4AFA ${pct}%, rgba(255,255,255,0.12) ${pct}%, rgba(255,255,255,0.12) 100%)`;

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-xs">
        <button
          type="button"
          onDoubleClick={() => onChange(defaultValue)}
          title="Double-click to reset"
          className={`transition-colors text-left ${
            isModified ? "text-white font-medium" : "text-zinc-400 hover:text-zinc-200"
          }`}
        >
          {label}
        </button>
        <span
          className={`font-mono text-[11px] tabular-nums ${
            isModified ? "text-[#A78BFA]" : "text-zinc-500"
          }`}
        >
          {value > 0 && min < 0 ? `+${value}` : value}
          {unit}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        style={{ background }}
        className="presety-slider"
      />
    </div>
  );
}
