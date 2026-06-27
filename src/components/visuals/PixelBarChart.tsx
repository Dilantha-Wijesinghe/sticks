"use client";

import { useMemo } from "react";
import { cn } from "@/lib/cn";

export interface BarDatum {
  label: string;
  value: number;
  /** Optional richer tooltip, e.g. a formatted cost. */
  title?: string;
}

export interface PixelBarChartProps {
  data: BarDatum[];
  height?: number;
  className?: string;
}

/** Minimal pixel bar chart: hard-edged ember bars on a baseline. */
export function PixelBarChart({ data, height = 140, className }: PixelBarChartProps) {
  const max = useMemo(() => Math.max(1, ...data.map((d) => d.value)), [data]);
  const labelStep = Math.max(1, Math.ceil(data.length / 8));
  const peak = useMemo(
    () => data.reduce((m, d, i) => (d.value > data[m].value ? i : m), 0),
    [data],
  );

  return (
    <div className={cn("w-full", className)}>
      <div
        className="flex items-end gap-[3px] border-b-[3px] border-ink"
        style={{ height }}
      >
        {data.map((d, i) => {
          const h = d.value === 0 ? 0 : Math.max(6, (d.value / max) * (height - 6));
          const isPeak = d.value > 0 && i === peak;
          return (
            <div
              key={i}
              className="flex-1 min-w-[3px] flex items-end"
              title={d.title ?? `${d.label}: ${d.value}`}
            >
              <div
                className={cn(
                  "w-full border-2 border-ink",
                  isPeak ? "bg-ember" : "bg-ash",
                )}
                style={{ height: `${h}px` }}
              />
            </div>
          );
        })}
      </div>
      <div className="flex gap-[3px] mt-1">
        {data.map((d, i) => (
          <div
            key={i}
            className="flex-1 min-w-[3px] text-center font-pixel text-[8px] text-muted truncate"
          >
            {i % labelStep === 0 ? d.label : ""}
          </div>
        ))}
      </div>
    </div>
  );
}
