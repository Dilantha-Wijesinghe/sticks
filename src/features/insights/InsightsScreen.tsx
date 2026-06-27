"use client";

import { useMemo, useState } from "react";
import { format, addDays, addWeeks, addMonths } from "date-fns";
import { useLogs, useTypeMap, useSettings } from "@/store/hooks";
import {
  buildRange,
  customRange,
  entriesInRange,
  summarize,
  averagePer,
  byType,
  busiestHour,
  buildBuckets,
  type RangeKey,
  type Range,
} from "@/lib/stats";
import { formatMoney, currencySymbol } from "@/lib/currency";
import { PixelChip } from "@/components/ui/PixelChip";
import { PixelStat } from "@/components/ui/PixelStat";
import { PixelBarChart } from "@/components/visuals/PixelBarChart";
import { StickSprite } from "@/components/visuals/CigSprites";
import { Icon } from "@/components/visuals/icons";

const RANGE_TABS: { key: RangeKey; label: string }[] = [
  { key: "day", label: "Day" },
  { key: "week", label: "Week" },
  { key: "month", label: "Month" },
  { key: "custom", label: "Range" },
];

function hourLabel(h: number) {
  return format(new Date().setHours(h, 0, 0, 0), "ha");
}

function rangeLabel(range: Range): string {
  switch (range.key) {
    case "day":
      return format(range.start, "EEE, d MMM yyyy");
    case "week":
      return `${format(range.start, "d MMM")} – ${format(range.end, "d MMM")}`;
    case "month":
      return format(range.start, "MMMM yyyy");
    case "custom":
      return `${format(range.start, "d MMM")} – ${format(range.end, "d MMM yyyy")}`;
  }
}

export function InsightsScreen() {
  const logs = useLogs();
  const typeMap = useTypeMap();
  const settings = useSettings();

  const [rangeKey, setRangeKey] = useState<RangeKey>("week");
  const [anchor, setAnchor] = useState(() => new Date());
  const [metric, setMetric] = useState<"count" | "cost">("count");
  const [customStart, setCustomStart] = useState(() =>
    format(addDays(new Date(), -6), "yyyy-MM-dd"),
  );
  const [customEnd, setCustomEnd] = useState(() => format(new Date(), "yyyy-MM-dd"));

  const range = useMemo<Range>(() => {
    if (rangeKey === "custom") {
      return customRange(new Date(customStart), new Date(customEnd));
    }
    return buildRange(rangeKey, anchor, settings.weekStartsOn);
  }, [rangeKey, anchor, customStart, customEnd, settings.weekStartsOn]);

  const entries = useMemo(() => entriesInRange(logs, range), [logs, range]);
  const total = useMemo(() => summarize(entries), [entries]);
  const buckets = useMemo(() => buildBuckets(entries, range), [entries, range]);
  const breakdown = useMemo(() => byType(entries, typeMap), [entries, typeMap]);
  const peakHour = useMemo(() => busiestHour(entries), [entries]);
  const cur = settings.currency;

  const avgDay = averagePer(total, range, "day");
  const avgWeek = averagePer(total, range, "week");
  const avgMonth = averagePer(total, range, "month");

  const barData = buckets.map((b) => ({
    label: b.label,
    value: metric === "count" ? b.count : Math.round(b.cost),
    title:
      metric === "count"
        ? `${b.label}: ${b.count} sticks`
        : `${b.label}: ${formatMoney(b.cost, cur)}`,
  }));

  function shift(dir: 1 | -1) {
    setAnchor((a) =>
      rangeKey === "day"
        ? addDays(a, dir)
        : rangeKey === "week"
          ? addWeeks(a, dir)
          : addMonths(a, dir),
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <h1 className="font-pixel text-lg uppercase tracking-wide">Insights</h1>

      {/* Range tabs */}
      <div className="flex gap-2">
        {RANGE_TABS.map((t) => (
          <PixelChip
            key={t.key}
            active={rangeKey === t.key}
            onClick={() => setRangeKey(t.key)}
            className="flex-1 justify-center"
          >
            {t.label}
          </PixelChip>
        ))}
      </div>

      {/* Range navigator / custom pickers */}
      {rangeKey === "custom" ? (
        <div className="flex items-center gap-2">
          <input
            type="date"
            value={customStart}
            max={customEnd}
            onChange={(e) => setCustomStart(e.target.value)}
            className="flex-1 pixel-box-sm bg-surface px-2 py-2 text-sm"
          />
          <span className="text-muted">–</span>
          <input
            type="date"
            value={customEnd}
            min={customStart}
            onChange={(e) => setCustomEnd(e.target.value)}
            className="flex-1 pixel-box-sm bg-surface px-2 py-2 text-sm"
          />
        </div>
      ) : (
        <div className="flex items-center justify-between gap-2">
          <button
            onClick={() => shift(-1)}
            aria-label="Previous"
            className="pixel-box-sm bg-surface pixel-press-sm p-2 text-ink"
          >
            <Icon name="chevronL" pixel={2} />
          </button>
          <div className="font-pixel text-xs uppercase text-center flex-1">
            {rangeLabel(range)}
          </div>
          <button
            onClick={() => shift(1)}
            aria-label="Next"
            className="pixel-box-sm bg-surface pixel-press-sm p-2 text-ink"
          >
            <Icon name="chevronR" pixel={2} />
          </button>
        </div>
      )}

      {/* Headline totals */}
      <div className="grid grid-cols-2 gap-3">
        <PixelStat label="Sticks" value={total.count} accent />
        <PixelStat label="Spent" value={formatMoney(total.cost, cur)} />
      </div>

      {/* Chart with metric toggle */}
      <div className="pixel-box bg-surface p-3">
        <div className="flex items-center justify-between mb-3">
          <span className="font-pixel text-[10px] uppercase text-muted">
            {metric === "count" ? "Sticks over time" : "Cost over time"}
          </span>
          <div className="flex gap-1.5">
            <PixelChip
              active={metric === "count"}
              onClick={() => setMetric("count")}
              className="!px-2 !py-1"
            >
              #
            </PixelChip>
            <PixelChip
              active={metric === "cost"}
              onClick={() => setMetric("cost")}
              className="!px-2 !py-1"
            >
              {currencySymbol(cur)}
            </PixelChip>
          </div>
        </div>
        {total.count === 0 ? (
          <div className="h-[140px] grid place-items-center font-pixel text-[10px] uppercase text-muted">
            no sticks in this range
          </div>
        ) : (
          <PixelBarChart data={barData} />
        )}
      </div>

      {/* Averages */}
      <div>
        <h2 className="font-pixel text-[10px] uppercase text-muted mb-2">
          Average cost
        </h2>
        <div className="grid grid-cols-3 gap-3">
          <PixelStat
            label="Per day"
            value={formatMoney(avgDay.cost, cur)}
            sub={`${avgDay.count.toFixed(1)} sticks`}
            compact
          />
          <PixelStat
            label="Per week"
            value={formatMoney(avgWeek.cost, cur)}
            sub={`${avgWeek.count.toFixed(1)} sticks`}
            compact
          />
          <PixelStat
            label="Per month"
            value={formatMoney(avgMonth.cost, cur)}
            sub={`${avgMonth.count.toFixed(0)} sticks`}
            compact
          />
        </div>
      </div>

      {/* Busiest hour */}
      {peakHour !== null && (
        <PixelStat
          label="Busiest hour"
          value={`${hourLabel(peakHour)} – ${hourLabel((peakHour + 1) % 24)}`}
          accent
        />
      )}

      {/* Cost by type */}
      {breakdown.length > 0 && (
        <div>
          <h2 className="font-pixel text-[10px] uppercase text-muted mb-2">
            By cigarette
          </h2>
          <ul className="flex flex-col gap-2">
            {breakdown.map((b) => {
              const pct = total.count ? (b.count / total.count) * 100 : 0;
              return (
                <li key={b.type.id} className="pixel-box-sm bg-surface p-3">
                  <div className="flex items-center gap-3">
                    <StickSprite type={b.type} pixel={2} />
                    <span className="font-pixel text-xs uppercase flex-1 truncate">
                      {b.type.name}
                    </span>
                    <span className="font-pixel text-xs">{b.count}×</span>
                    <span className="text-sm text-muted w-20 text-right">
                      {formatMoney(b.cost, cur)}
                    </span>
                  </div>
                  <div className="mt-2 h-2 bg-surface-2 border border-ink">
                    <div
                      className="h-full bg-ember"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
