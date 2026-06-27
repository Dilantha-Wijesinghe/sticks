"use client";

import { useMemo } from "react";
import type { CigType, LogEntry } from "@/types";
import { ButtSprite } from "./CigSprites";
import { SmokePuff } from "./SmokePuff";
import { timeLabel } from "@/lib/date";

const MAX_VISIBLE = 48;
const COLS = 8;
const ROWS = 6; // 8×6 = 48 = MAX_VISIBLE

interface Placed {
  log: LogEntry;
  type: CigType;
  left: number;
  top: number;
  rot: number;
}

function hashStr(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
}

/** Grid-snapped placement with per-butt jitter — no overlaps, still organic. */
function gridPlace(idx: number, id: string) {
  const h = hashStr(id);
  const col = idx % COLS;
  const row = Math.floor(idx / COLS);
  const cellW = 100 / COLS;
  const cellH = 100 / ROWS;
  // Jitter ±15% of cell size — keeps rotated butts clear of adjacent cells
  const jx = ((h % 21) - 10) / 10 * cellW * 0.15;
  const jy = (((h >>> 8) % 21) - 10) / 10 * cellH * 0.15;
  return {
    left: (col + 0.5) * cellW + jx,
    top: (row + 0.5) * cellH + jy,
    rot: ((h >>> 16) % 50) - 25,
  };
}

export interface AshtrayProps {
  logs: LogEntry[]; // today's logs, chronological
  typeMap: Map<string, CigType>;
  burst: number; // increments on each new log → triggers smoke
  onUndo?: (id: string) => void;
}

export function Ashtray({ logs, typeMap, burst, onUndo }: AshtrayProps) {
  const placed = useMemo<Placed[]>(() => {
    const visible = logs.slice(-MAX_VISIBLE);
    return visible
      .map((log, idx) => {
        const type = typeMap.get(log.typeId);
        if (!type) return null;
        const s = gridPlace(idx, log.id);
        return { log, type, left: s.left, top: s.top, rot: s.rot };
      })
      .filter(Boolean) as Placed[];
  }, [logs, typeMap]);

  const overflow = Math.max(0, logs.length - MAX_VISIBLE);
  const lastId = logs.length ? logs[logs.length - 1].id : null;

  return (
    <div className="pixel-inset bg-surface-2 relative aspect-[4/3] w-full overflow-hidden">
      {/* smoke rises from the centre rim */}
      <SmokePuff burst={burst} className="left-1/2 top-3" />

      {placed.length === 0 ? (
        <div className="absolute inset-0 grid place-items-center text-center px-6">
          <div className="flex flex-col items-center gap-3">
            <span className="anim-ember anim-float text-muted text-lg select-none" aria-hidden>
              ✦
            </span>
            <p className="font-pixel text-[11px] uppercase leading-relaxed text-muted">
              empty ashtray
              <br />
              tap below to log a stick
            </p>
            <span className="anim-blink font-pixel text-[11px] text-muted select-none" aria-hidden>█</span>
          </div>
        </div>
      ) : (
        placed.map((p, idx) => {
          const isLast = p.log.id === lastId;
          return (
            // Outer element owns positioning + centering (Tailwind `translate`
            // property); inner span owns rotation + the drop animation, so the
            // animation never clobbers the centering transform.
            <button
              key={p.log.id}
              type="button"
              title={`${p.type.name} · ${timeLabel(p.log.ts)} — tap to undo`}
              onClick={() => onUndo?.(p.log.id)}
              className="absolute -translate-x-1/2 -translate-y-1/2 hover:z-50 hover:scale-110 transition-transform"
              style={{ left: `${p.left}%`, top: `${p.top}%`, zIndex: idx + 1 }}
            >
              <span
                className={`block ${isLast ? "anim-drop" : ""}`}
                style={{
                  // @ts-expect-error custom prop consumed by drop-in keyframe
                  "--r": `${p.rot}deg`,
                  transform: `rotate(${p.rot}deg)`,
                }}
              >
                <ButtSprite type={p.type} pixel={4} />
              </span>
            </button>
          );
        })
      )}

      {overflow > 0 ? (
        <div className="absolute bottom-1 right-1 bg-ink text-bg font-pixel text-[10px] px-2 py-1">
          +{overflow}
        </div>
      ) : null}
    </div>
  );
}
