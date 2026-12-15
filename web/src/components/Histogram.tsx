"use client";

import React from "react";
import { HistogramData } from "@/lib/imageEngine";

interface HistogramProps {
  data: HistogramData | null;
}

function buildAreaPath(values: number[], width: number, height: number): string {
  if (!values.length) return "";
  const step = width / (values.length - 1);
  let d = `M 0 ${height}`;
  for (let i = 0; i < values.length; i++) {
    const x = i * step;
    const y = height - values[i] * (height - 4);
    d += ` L ${x.toFixed(1)} ${y.toFixed(1)}`;
  }
  d += ` L ${width} ${height} Z`;
  return d;
}

export function Histogram({ data }: HistogramProps) {
  const width = 260;
  const height = 66;

  return (
    <div className="rounded-xl bg-[#161619] border border-white/[0.06] p-3">
      <div className="flex items-center justify-between mb-2">
        <span className="text-[10px] font-mono font-medium uppercase tracking-widest text-zinc-500">
          Histogram
        </span>
        <div className="flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-red-500/80" />
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500/80" />
          <span className="w-1.5 h-1.5 rounded-full bg-blue-500/80" />
        </div>
      </div>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-[64px] rounded-lg bg-[#0B0B0D] overflow-hidden"
        preserveAspectRatio="none"
      >
        {/* Subtle tonal gridlines */}
        {[0.25, 0.5, 0.75].map((x) => (
          <line
            key={x}
            x1={x * width}
            y1={0}
            x2={x * width}
            y2={height}
            stroke="rgba(255,255,255,0.06)"
            strokeWidth="1"
          />
        ))}
        {data && (
          <>
            <path d={buildAreaPath(data.r, width, height)} fill="rgba(239,68,68,0.28)" />
            <path d={buildAreaPath(data.g, width, height)} fill="rgba(34,197,94,0.26)" />
            <path d={buildAreaPath(data.b, width, height)} fill="rgba(59,130,246,0.28)" />
            <path
              d={buildAreaPath(data.l, width, height)}
              fill="rgba(255,255,255,0.16)"
              stroke="rgba(255,255,255,0.55)"
              strokeWidth="1"
            />
          </>
        )}
      </svg>
    </div>
  );
}
