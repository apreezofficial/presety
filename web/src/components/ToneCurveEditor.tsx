"use client";

import React, { useMemo, useRef, useState } from "react";
import { RotateCcw } from "lucide-react";
import { CurvePoint, ToneCurve } from "@/types/editor";
import { buildCurveLUT } from "@/lib/imageEngine";

type ChannelKey = keyof ToneCurve;

const CHANNELS: { key: ChannelKey; label: string; color: string }[] = [
  { key: "rgb", label: "RGB", color: "#EAEAEA" },
  { key: "r", label: "Red", color: "#EF4444" },
  { key: "g", label: "Green", color: "#22C55E" },
  { key: "b", label: "Blue", color: "#3B82F6" },
];

interface ToneCurveEditorProps {
  curve: ToneCurve;
  onChange: (next: ToneCurve) => void;
}

export function ToneCurveEditor({ curve, onChange }: ToneCurveEditorProps) {
  const [channel, setChannel] = useState<ChannelKey>("rgb");
  const [draggingIdx, setDraggingIdx] = useState<number | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);

  const points = curve[channel];
  const activeColor =
    CHANNELS.find((c) => c.key === channel)?.color ?? "#EAEAEA";

  const curvePath = useMemo(() => {
    const lut = buildCurveLUT(points);
    const size = 200;
    let d = "";
    for (let i = 0; i < 256; i += 4) {
      const x = (i / 255) * size;
      const y = (1 - lut[i] / 255) * size;
      d += `${i === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)} `;
    }
    const lastY = (1 - lut[255] / 255) * size;
    d += `L ${size} ${lastY.toFixed(1)}`;
    return d;
  }, [points]);

  const getNormalizedCoords = (e: React.PointerEvent<SVGSVGElement>) => {
    const rect = svgRef.current!.getBoundingClientRect();
    const x = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    const y = Math.min(1, Math.max(0, 1 - (e.clientY - rect.top) / rect.height));
    return { x: Math.round(x * 1000) / 1000, y: Math.round(y * 1000) / 1000 };
  };

  const updateChannel = (nextPts: CurvePoint[]) => {
    onChange({
      ...curve,
      [channel]: [...nextPts].sort((a, b) => a.x - b.x),
    });
  };

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    const pos = getNormalizedCoords(e);
    // Check if near an existing point
    const hitIdx = points.findIndex(
      (p) => Math.hypot(p.x - pos.x, p.y - pos.y) < 0.08
    );

    if (hitIdx !== -1) {
      setDraggingIdx(hitIdx);
      (e.currentTarget as SVGSVGElement).setPointerCapture(e.pointerId);
      return;
    }

    // Add a new control point
    if (points.length < 9) {
      const next = [...points, pos].sort((a, b) => a.x - b.x);
      const newIdx = next.findIndex((p) => p.x === pos.x && p.y === pos.y);
      updateChannel(next);
      setDraggingIdx(newIdx);
      (e.currentTarget as SVGSVGElement).setPointerCapture(e.pointerId);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (draggingIdx === null) return;
    const pos = getNormalizedCoords(e);
    const next = points.map((p, idx) => {
      if (idx !== draggingIdx) return p;
      // Lock endpoints horizontally to x=0 and x=1
      if (idx === 0) return { x: 0, y: pos.y };
      if (idx === points.length - 1) return { x: 1, y: pos.y };
      const minX = points[idx - 1].x + 0.03;
      const maxX = points[idx + 1].x - 0.03;
      return {
        x: Math.min(maxX, Math.max(minX, pos.x)),
        y: pos.y,
      };
    });
    onChange({ ...curve, [channel]: next });
  };

  const handlePointerUp = () => {
    setDraggingIdx(null);
  };

  const handleRemovePoint = (idx: number) => {
    if (idx === 0 || idx === points.length - 1) return;
    updateChannel(points.filter((_, i) => i !== idx));
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1 bg-[#0E0E10] p-1 rounded-xl border border-white/[0.06]">
          {CHANNELS.map((c) => (
            <button
              key={c.key}
              type="button"
              onClick={() => setChannel(c.key)}
              className={`px-2 py-1 pointer-coarse:py-2 rounded-lg text-[11px] font-medium transition-all ${
                channel === c.key
                  ? "bg-[#222226] text-white shadow-sm"
                  : "text-zinc-500 hover:text-zinc-200"
              }`}
            >
              <span
                className="inline-block w-1.5 h-1.5 rounded-full mr-1.5"
                style={{ backgroundColor: c.color }}
              />
              {c.label}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() =>
            updateChannel([
              { x: 0, y: 0 },
              { x: 1, y: 1 },
            ])
          }
          title="Reset channel curve"
          className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/5 transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="max-lg:max-w-60 mx-auto rounded-xl bg-[#0B0B0D] border border-white/[0.06] p-2.5">
        <svg
          ref={svgRef}
          viewBox="0 0 200 200"
          className="w-full aspect-square cursor-crosshair touch-none select-none"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
        >
          {/* Grid */}
          {[50, 100, 150].map((v) => (
            <g key={v}>
              <line
                x1={v}
                y1={0}
                x2={v}
                y2={200}
                stroke="rgba(255,255,255,0.06)"
                strokeWidth="1"
              />
              <line
                x1={0}
                y1={v}
                x2={200}
                y2={v}
                stroke="rgba(255,255,255,0.06)"
                strokeWidth="1"
              />
            </g>
          ))}
          {/* Reference diagonal */}
          <line
            x1={0}
            y1={200}
            x2={200}
            y2={0}
            stroke="rgba(255,255,255,0.12)"
            strokeDasharray="4 4"
            strokeWidth="1"
          />
          {/* Spline */}
          <path
            d={curvePath}
            fill="none"
            stroke={activeColor}
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          {/* Control points */}
          {points.map((p, idx) => (
            <circle
              key={`${idx}-${p.x}`}
              cx={p.x * 200}
              cy={(1 - p.y) * 200}
              r={draggingIdx === idx ? 6.5 : 5}
              fill="#09090B"
              stroke={idx === draggingIdx ? "#F59E0B" : activeColor}
              strokeWidth="2.5"
              className="cursor-grab active:cursor-grabbing"
              onDoubleClick={(e) => {
                e.stopPropagation();
                handleRemovePoint(idx);
              }}
            />
          ))}
        </svg>
        <p className="text-[11px] text-zinc-500 mt-2 text-center">
          Tap to add a point, double-tap to remove it
        </p>
      </div>
    </div>
  );
}
