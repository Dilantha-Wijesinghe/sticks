"use client";

import { useMemo, useState } from "react";
import {
  format,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  addDays,
  addMonths,
  isSameMonth,
  isToday,
  isFuture,
} from "date-fns";
import { useLogs, useTypeMap, useSettings } from "@/store/hooks";
import { useStore } from "@/store/store";
import { heatmapCounts, entriesOnDay, summarize } from "@/lib/stats";
import { dayKey, timeLabel } from "@/lib/date";
import { formatMoney } from "@/lib/currency";
import { Icon } from "@/components/visuals/icons";
import { StickSprite } from "@/components/visuals/CigSprites";
import { PixelModal } from "@/components/ui/PixelModal";
import { PixelButton } from "@/components/ui/PixelButton";

// Intensity → background. Literal classes so Tailwind keeps them.
const HEAT = ["bg-surface-2", "bg-ember/30", "bg-ember/50", "bg-ember/75", "bg-ember"];
function heatLevel(count: number): number {
  if (count <= 0) return 0;
  if (count <= 2) return 1;
  if (count <= 5) return 2;
  if (count <= 9) return 3;
  return 4;
}

export function CalendarScreen() {
  const logs = useLogs();
  const typeMap = useTypeMap();
  const settings = useSettings();
  const removeLog = useStore((s) => s.removeLog);

  const [anchor, setAnchor] = useState(() => new Date());
  const [selected, setSelected] = useState<string | null>(null);

  const counts = useMemo(() => heatmapCounts(logs), [logs]);

  const weekStartsOn = settings.weekStartsOn;
  const cells = useMemo(() => {
    const gridStart = startOfWeek(startOfMonth(anchor), { weekStartsOn });
    const gridEnd = endOfWeek(endOfMonth(anchor), { weekStartsOn });
    return eachDayOfInterval({ start: gridStart, end: gridEnd });
  }, [anchor, weekStartsOn]);

  const monthTotal = useMemo(() => {
    const inMonth = logs.filter((l) => isSameMonth(new Date(l.ts), anchor));
    return summarize(inMonth);
  }, [logs, anchor]);

  const weekdayLabels = useMemo(() => {
    const base = startOfWeek(new Date(), { weekStartsOn });
    return Array.from({ length: 7 }, (_, i) => format(addDays(base, i), "EEEEE"));
  }, [weekStartsOn]);

  const selectedEntries = useMemo(
    () =>
      selected
        ? entriesOnDay(logs, selected).sort((a, b) => a.ts.localeCompare(b.ts))
        : [],
    [logs, selected],
  );
  const selectedSummary = summarize(selectedEntries);
  const cur = settings.currency;

  return (
    <div className="flex flex-col gap-4">
      <h1 className="font-pixel text-lg uppercase tracking-wide">Days</h1>

      {/* Month navigator */}
      <div className="flex items-center justify-between gap-2">
        <button
          onClick={() => setAnchor((a) => addMonths(a, -1))}
          aria-label="Previous month"
          className="pixel-box-sm bg-surface pixel-press-sm p-2"
        >
          <Icon name="chevronL" pixel={2} />
        </button>
        <div className="text-center">
          <div className="font-pixel text-sm uppercase">
            {format(anchor, "MMMM yyyy")}
          </div>
          <div className="text-xs text-muted">
            {monthTotal.count} sticks · {formatMoney(monthTotal.cost, cur)}
          </div>
        </div>
        <button
          onClick={() => setAnchor((a) => addMonths(a, 1))}
          aria-label="Next month"
          className="pixel-box-sm bg-surface pixel-press-sm p-2"
        >
          <Icon name="chevronR" pixel={2} />
        </button>
      </div>

      {/* Weekday header */}
      <div className="grid grid-cols-7 gap-1.5">
        {weekdayLabels.map((d, i) => (
          <div
            key={i}
            className="text-center font-pixel text-[9px] uppercase text-muted"
          >
            {d}
          </div>
        ))}
      </div>

      {/* Heat grid */}
      <div className="grid grid-cols-7 gap-1.5">
        {cells.map((day) => {
          const key = dayKey(day);
          const count = counts.get(key) ?? 0;
          const inMonth = isSameMonth(day, anchor);
          const future = isFuture(day) && !isToday(day);
          const level = heatLevel(count);
          return (
            <button
              key={key}
              disabled={future}
              onClick={() => setSelected(key)}
              className={[
                "aspect-square border-2 border-ink relative pixel-press-sm",
                HEAT[level],
                !inMonth ? "opacity-35" : "",
                future ? "opacity-20 pointer-events-none" : "",
                isToday(day) ? "shadow-[0_0_0_2px_var(--color-ember)]" : "",
              ].join(" ")}
              title={`${format(day, "d MMM")}: ${count} sticks`}
            >
              <span
                className={`absolute top-0.5 left-1 font-pixel text-[9px] ${
                  level >= 3 ? "text-white" : "text-ink"
                }`}
              >
                {format(day, "d")}
              </span>
            </button>
          );
        })}
      </div>

      {/* Legend */}
      <div className="flex items-center gap-2 justify-end text-[9px] font-pixel uppercase text-muted">
        <span>less</span>
        {HEAT.map((c, i) => (
          <span key={i} className={`inline-block w-4 h-4 border-2 border-ink ${c}`} />
        ))}
        <span>more</span>
      </div>

      {/* Day detail */}
      <PixelModal
        open={selected !== null}
        onClose={() => setSelected(null)}
        // `new Date('yyyy-MM-dd')` parses as UTC; for far-negative-UTC zones the
        // title could read one day off. Cross-timezone handling is intentionally
        // out of scope for a personal tracker.
        title={selected ? format(new Date(selected), "EEE, d MMM yyyy") : ""}
      >
        <div className="flex items-center justify-between mb-3">
          <span className="font-pixel text-2xl text-ember">
            {selectedSummary.count}
          </span>
          <span className="font-pixel text-sm">
            {formatMoney(selectedSummary.cost, cur)}
          </span>
        </div>
        {selectedEntries.length === 0 ? (
          <p className="text-sm text-muted">No sticks logged this day.</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {selectedEntries.map((e) => {
              const t = typeMap.get(e.typeId);
              return (
                <li
                  key={e.id}
                  className="flex items-center gap-3 pixel-box-sm bg-surface p-2"
                >
                  {t ? <StickSprite type={t} pixel={2} /> : null}
                  <span className="flex-1">
                    <span className="font-pixel text-xs uppercase">
                      {t?.name ?? "Unknown"}
                    </span>
                    <span className="block text-xs text-muted">
                      {timeLabel(e.ts)} · {formatMoney(e.priceAtLog, cur)}
                    </span>
                  </span>
                  <PixelButton
                    size="sm"
                    variant="danger"
                    onClick={() => removeLog(e.id)}
                    aria-label="Delete this log"
                  >
                    <Icon name="trash" pixel={2} />
                  </PixelButton>
                </li>
              );
            })}
          </ul>
        )}
      </PixelModal>
    </div>
  );
}
