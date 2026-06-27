import { describe, it, expect, beforeEach } from "vitest";
import type { AppData, ExportFile } from "@/types";
import { SCHEMA_VERSION } from "@/store/storage";
import { parseExport } from "./validation";
import { useStore, selectAppData } from "@/store/store";
import { STORAGE_KEY } from "@/store/storage";

const sample: AppData = {
  types: [
    {
      id: "a",
      name: "Reds",
      color: "#fff",
      accentColor: "#f00",
      pattern: "classic",
      pricePerStick: 75,
      archived: false,
      createdAt: "2024-01-01T00:00:00.000Z",
    },
  ],
  logs: [
    { id: "l1", typeId: "a", ts: "2026-06-20T09:00:00.000Z", priceAtLog: 75 },
    { id: "l2", typeId: "a", ts: "2026-06-20T10:00:00.000Z", priceAtLog: 75 },
  ],
  settings: {
    currency: "USD",
    weekStartsOn: 0,
    theme: "crt",
    defaultTypeId: "a",
    soundOn: true,
    hapticsOn: false,
    musicOn: true,
    musicVolume: 0.15,
  },
};

function wrap(data: AppData): string {
  const file: ExportFile = {
    app: "sticks",
    schemaVersion: SCHEMA_VERSION,
    exportedAt: new Date().toISOString(),
    data,
  };
  return JSON.stringify(file, null, 2);
}

describe("parseExport round-trip", () => {
  it("export → import yields identical data", () => {
    const result = parseExport(wrap(sample));
    expect(result.ok).toBe(true);
    expect(result.data).toEqual(sample);
  });

  it("accepts a bare AppData object too", () => {
    const result = parseExport(JSON.stringify(sample));
    expect(result.ok).toBe(true);
    expect(result.data?.logs).toHaveLength(2);
  });

  it("rejects invalid JSON", () => {
    expect(parseExport("not json").ok).toBe(false);
  });

  it("rejects a non-Sticks object", () => {
    expect(parseExport(JSON.stringify({ hello: "world" })).ok).toBe(false);
  });

  it("fills missing settings from defaults", () => {
    const partial = JSON.stringify({ types: sample.types, logs: sample.logs });
    const result = parseExport(partial);
    expect(result.ok).toBe(true);
    expect(result.data?.settings.currency).toBe("LKR"); // default
  });
});

describe("store replace + merge", () => {
  beforeEach(() => {
    useStore.getState().clearAll();
  });

  it("replaceAll swaps in imported data exactly", () => {
    useStore.getState().replaceAll(sample);
    expect(selectAppData(useStore.getState())).toEqual(sample);
  });

  it("logCig appends a log, snapshots price, and sets the default type", () => {
    useStore.getState().replaceAll(sample);
    // change the price after import; the snapshot must use the live price
    useStore.getState().updateType("a", { pricePerStick: 99 });
    const before = useStore.getState().logs.length;

    const id = useStore.getState().logCig("a");
    const state = useStore.getState();

    expect(id).toBeTruthy();
    expect(state.logs).toHaveLength(before + 1);
    const newest = state.logs[state.logs.length - 1];
    expect(newest.typeId).toBe("a");
    expect(newest.priceAtLog).toBe(99); // snapshot of current price
    expect(state.settings.defaultTypeId).toBe("a");
  });

  it("logCig returns null when there are no types", () => {
    useStore.getState().replaceAll({
      types: [],
      logs: [],
      settings: { ...sample.settings, defaultTypeId: null },
    });
    expect(useStore.getState().logCig()).toBeNull();
  });

  it("mergeData dedupes by log id and adds only new entries", () => {
    useStore.getState().replaceAll(sample);
    const incoming: AppData = {
      types: sample.types, // same type id → not duplicated
      logs: [
        sample.logs[0], // duplicate id l1 → ignored
        { id: "l3", typeId: "a", ts: "2026-06-21T09:00:00.000Z", priceAtLog: 80 },
      ],
      settings: sample.settings,
    };
    useStore.getState().mergeData(incoming);

    const state = useStore.getState();
    expect(state.logs.map((l) => l.id).sort()).toEqual(["l1", "l2", "l3"]);
    expect(state.types).toHaveLength(1); // no type duplication
  });
});

describe("rehydration (regression: never clobber saved data with seed)", () => {
  it("loads existing saved data without re-seeding over it", async () => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        version: SCHEMA_VERSION,
        state: { types: sample.types, logs: sample.logs, settings: sample.settings },
      }),
    );
    await useStore.persist.rehydrate();
    expect(useStore.getState().logs).toHaveLength(2); // intact
    expect(useStore.getState().types).toHaveLength(1); // not re-seeded
  });

  it("seeds example cigarettes only when storage is empty", async () => {
    localStorage.removeItem(STORAGE_KEY);
    useStore.setState({ types: [], logs: [] });
    await useStore.persist.rehydrate();
    expect(useStore.getState().types.length).toBeGreaterThan(0); // seeded
    expect(useStore.getState().logs).toHaveLength(0);
  });
});
