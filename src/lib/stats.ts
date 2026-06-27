import {
  startOfDay,
  endOfDay,
  startOfWeek,
  endOfWeek,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  eachWeekOfInterval,
  eachMonthOfInterval,
  differenceInCalendarDays,
  isWithinInterval,
  format,
  getHours,
} from "date-fns";
import type { CigType, LogEntry } from "@/types";
import { dayKey } from "./date";

export type RangeKey = "day" | "week" | "month" | "custom";

export interface Range {
  key: RangeKey;
  start: Date; // inclusive
  end: Date; // inclusive
}

export interface Summary {
  count: number;
  cost: number;
}

export interface Bucket {
  key: string;
  label: string;
  count: number;
  cost: number;
}

export interface TypeBreakdown {
  type: CigType;
  count: number;
  cost: number;
}

type WeekStart = 0 | 1;

/** Build a day/week/month range around an anchor date. */
export function buildRange(
  key: Exclude<RangeKey, "custom">,
  anchor: Date,
  weekStartsOn: WeekStart,
): Range {
  switch (key) {
    case "day":
      return { key, start: startOfDay(anchor), end: endOfDay(anchor) };
    case "week":
      return {
        key,
        start: startOfWeek(anchor, { weekStartsOn }),
        end: endOfWeek(anchor, { weekStartsOn }),
      };
    case "month":
      return { key, start: startOfMonth(anchor), end: endOfMonth(anchor) };
  }
}

export function customRange(start: Date, end: Date): Range {
  return { key: "custom", start: startOfDay(start), end: endOfDay(end) };
}

export function entriesInRange(logs: LogEntry[], range: Range): LogEntry[] {
  return logs.filter((l) =>
    isWithinInterval(new Date(l.ts), { start: range.start, end: range.end }),
  );
}

export function entriesOnDay(logs: LogEntry[], key: string): LogEntry[] {
  return logs.filter((l) => dayKey(l.ts) === key);
}

export function summarize(entries: LogEntry[]): Summary {
  let cost = 0;
  for (const e of entries) cost += e.priceAtLog;
  return { count: entries.length, cost };
}

/** Inclusive calendar-day span of a range (min 1). */
export function rangeDays(range: Range): number {
  return Math.max(1, differenceInCalendarDays(range.end, range.start) + 1);
}

/** Average summary per period (day/week/month) across the range. */
export function averagePer(
  total: Summary,
  range: Range,
  period: "day" | "week" | "month",
): Summary {
  const days = rangeDays(range);
  const divisor =
    period === "day" ? days : period === "week" ? days / 7 : days / 30.4375;
  const d = Math.max(divisor, 1e-9);
  return { count: total.count / d, cost: total.cost / d };
}

export function byType(
  entries: LogEntry[],
  typeMap: Map<string, CigType>,
): TypeBreakdown[] {
  const acc = new Map<string, { count: number; cost: number }>();
  for (const e of entries) {
    const cur = acc.get(e.typeId) ?? { count: 0, cost: 0 };
    cur.count += 1;
    cur.cost += e.priceAtLog;
    acc.set(e.typeId, cur);
  }
  const out: TypeBreakdown[] = [];
  for (const [typeId, v] of acc) {
    const type = typeMap.get(typeId);
    if (type) out.push({ type, count: v.count, cost: v.cost });
  }
  return out.sort((a, b) => b.count - a.count);
}

/** Map of dayKey → count across all logs, for the calendar heatmap. */
export function heatmapCounts(logs: LogEntry[]): Map<string, number> {
  const m = new Map<string, number>();
  for (const l of logs) {
    const k = dayKey(l.ts);
    m.set(k, (m.get(k) ?? 0) + 1);
  }
  return m;
}

/** Hour (0–23) with the most logs, or null if none. */
export function busiestHour(entries: LogEntry[]): number | null {
  if (entries.length === 0) return null;
  const hours = new Array(24).fill(0);
  for (const e of entries) hours[getHours(new Date(e.ts))] += 1;
  let best = 0;
  for (let h = 1; h < 24; h++) if (hours[h] > hours[best]) best = h;
  return best;
}

type Granularity = "hour" | "day" | "week" | "month";

function granularityFor(range: Range): Granularity {
  if (range.key === "day") return "hour";
  const days = rangeDays(range);
  if (days <= 31) return "day";
  if (days <= 183) return "week";
  return "month";
}

/** Bucket entries into bars appropriate for the range's span. */
export function buildBuckets(entries: LogEntry[], range: Range): Bucket[] {
  const gran = granularityFor(range);

  if (gran === "hour") {
    const buckets: Bucket[] = Array.from({ length: 24 }, (_, h) => ({
      key: String(h),
      label: h % 6 === 0 ? format(new Date().setHours(h), "ha") : "",
      count: 0,
      cost: 0,
    }));
    for (const e of entries) {
      const b = buckets[getHours(new Date(e.ts))];
      b.count += 1;
      b.cost += e.priceAtLog;
    }
    return buckets;
  }

  const starts =
    gran === "day"
      ? eachDayOfInterval({ start: range.start, end: range.end })
      : gran === "week"
        ? eachWeekOfInterval({ start: range.start, end: range.end })
        : eachMonthOfInterval({ start: range.start, end: range.end });

  const fmtKey =
    gran === "month" ? "yyyy-MM" : gran === "week" ? "yyyy-ww" : "yyyy-MM-dd";
  const fmtLabel =
    gran === "month" ? "MMM" : gran === "week" ? "d/M" : "d";

  const index = new Map<string, Bucket>();
  const buckets: Bucket[] = starts.map((d) => {
    const b: Bucket = {
      key: format(d, fmtKey),
      label: format(d, fmtLabel),
      count: 0,
      cost: 0,
    };
    index.set(b.key, b);
    return b;
  });

  for (const e of entries) {
    const k = format(new Date(e.ts), fmtKey);
    const b = index.get(k);
    if (b) {
      b.count += 1;
      b.cost += e.priceAtLog;
    }
  }
  return buckets;
}
