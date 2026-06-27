import { describe, it, expect } from "vitest";
import type { CigType, LogEntry } from "@/types";
import {
  buildRange,
  customRange,
  entriesInRange,
  entriesOnDay,
  summarize,
  averagePer,
  byType,
  heatmapCounts,
  busiestHour,
  buildBuckets,
  rangeDays,
} from "./stats";

const typeA: CigType = {
  id: "a",
  name: "A",
  color: "#fff",
  accentColor: "#f00",
  pattern: "classic",
  pricePerStick: 10,
  archived: false,
  createdAt: "2024-01-01T00:00:00.000Z",
};
const typeB: CigType = { ...typeA, id: "b", name: "B", pricePerStick: 20 };
const typeMap = new Map([
  ["a", typeA],
  ["b", typeB],
]);

// helper to make a log at a local datetime
function log(id: string, typeId: string, local: string, price: number): LogEntry {
  return { id, typeId, ts: new Date(local).toISOString(), priceAtLog: price };
}

const logs: LogEntry[] = [
  log("1", "a", "2026-06-20T09:30:00", 10),
  log("2", "a", "2026-06-20T09:45:00", 10),
  log("3", "b", "2026-06-20T22:10:00", 20),
  log("4", "a", "2026-06-21T08:00:00", 12), // price changed snapshot
  log("5", "b", "2026-06-27T14:00:00", 20),
];

describe("summarize", () => {
  it("counts and sums priceAtLog snapshots", () => {
    expect(summarize(logs)).toEqual({ count: 5, cost: 72 });
  });
});

describe("entriesOnDay", () => {
  it("buckets by local day", () => {
    expect(entriesOnDay(logs, "2026-06-20")).toHaveLength(3);
    expect(entriesOnDay(logs, "2026-06-21")).toHaveLength(1);
    expect(entriesOnDay(logs, "2026-06-22")).toHaveLength(0);
  });
});

describe("buildRange / entriesInRange", () => {
  it("day range captures only that day", () => {
    const r = buildRange("day", new Date("2026-06-20T12:00:00"), 1);
    expect(entriesInRange(logs, r)).toHaveLength(3);
  });

  it("week range (Mon start) over the 20th captures that week", () => {
    // 2026-06-20 is a Saturday; Mon-start week is 15th–21st
    const r = buildRange("week", new Date("2026-06-20T12:00:00"), 1);
    expect(entriesInRange(logs, r)).toHaveLength(4); // logs 1-4
    expect(rangeDays(r)).toBe(7);
  });

  it("month range captures all June logs", () => {
    const r = buildRange("month", new Date("2026-06-10T00:00:00"), 1);
    expect(entriesInRange(logs, r)).toHaveLength(5);
  });
});

describe("averagePer", () => {
  it("computes per-day average over a custom range", () => {
    const r = customRange(new Date("2026-06-20"), new Date("2026-06-21")); // 2 days
    const entries = entriesInRange(logs, r);
    const total = summarize(entries); // count 4, cost 52
    const perDay = averagePer(total, r, "day");
    expect(perDay.count).toBeCloseTo(2); // 4 / 2
    expect(perDay.cost).toBeCloseTo(26); // 52 / 2
  });
});

describe("byType", () => {
  it("groups counts and cost by type, sorted by count", () => {
    const b = byType(logs, typeMap);
    expect(b[0].type.id).toBe("a");
    expect(b[0].count).toBe(3);
    expect(b[0].cost).toBe(32); // 10+10+12
    const bEntry = b.find((x) => x.type.id === "b")!;
    expect(bEntry.count).toBe(2);
    expect(bEntry.cost).toBe(40);
  });
});

describe("heatmapCounts", () => {
  it("maps dayKey to counts", () => {
    const m = heatmapCounts(logs);
    expect(m.get("2026-06-20")).toBe(3);
    expect(m.get("2026-06-21")).toBe(1);
    expect(m.get("2026-06-27")).toBe(1);
  });
});

describe("busiestHour", () => {
  it("finds the hour with most logs", () => {
    expect(busiestHour(logs)).toBe(9); // two logs at 09:xx
    expect(busiestHour([])).toBeNull();
  });
});

describe("buildBuckets", () => {
  it("returns 24 hourly buckets for a day range", () => {
    const r = buildRange("day", new Date("2026-06-20T12:00:00"), 1);
    const buckets = buildBuckets(entriesInRange(logs, r), r);
    expect(buckets).toHaveLength(24);
    expect(buckets[9].count).toBe(2);
    expect(buckets[22].count).toBe(1);
  });

  it("returns one daily bucket per day for a week range", () => {
    const r = buildRange("week", new Date("2026-06-20T12:00:00"), 1);
    const buckets = buildBuckets(entriesInRange(logs, r), r);
    expect(buckets).toHaveLength(7);
    const total = buckets.reduce((s, b) => s + b.count, 0);
    expect(total).toBe(4);
  });
});
