import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { AppData, CigType, LogEntry, Settings } from "@/types";
import { uid } from "@/lib/id";
import { STORAGE_KEY, SCHEMA_VERSION } from "./storage";
import { seedData, emptyData } from "./seed";

export interface StoreState extends AppData {
  // ── logging ──────────────────────────────────────────────
  /** Log a smoked cigarette. Falls back to the default type. Returns log id. */
  logCig: (typeId?: string) => string | null;
  /** Remove a single log (used for undo and day-detail delete). */
  removeLog: (id: string) => void;

  // ── types ────────────────────────────────────────────────
  addType: (input: Omit<CigType, "id" | "createdAt" | "archived">) => string;
  updateType: (id: string, patch: Partial<Omit<CigType, "id">>) => void;
  archiveType: (id: string, archived: boolean) => void;
  /** Hard-delete a type and all of its logs. */
  deleteType: (id: string) => void;

  // ── settings ─────────────────────────────────────────────
  setSettings: (patch: Partial<Settings>) => void;
  setDefaultType: (id: string) => void;

  // ── data management ──────────────────────────────────────
  replaceAll: (data: AppData) => void;
  mergeData: (data: AppData) => void;
  clearAll: () => void;
}

function resolveDefaultType(state: AppData, typeId?: string): CigType | undefined {
  const wanted = typeId ?? state.settings.defaultTypeId ?? undefined;
  const byId = wanted ? state.types.find((t) => t.id === wanted) : undefined;
  if (byId && !byId.archived) return byId;
  // graceful fallback: first non-archived type
  return state.types.find((t) => !t.archived);
}

export const useStore = create<StoreState>()(
  persist(
    (set, get) => ({
      // Start EMPTY, not seeded — see emptyData() for why. New users are seeded
      // in onRehydrateStorage once we've confirmed storage is genuinely empty.
      ...emptyData(),

      logCig: (typeId) => {
        const state = get();
        const type = resolveDefaultType(state, typeId);
        if (!type) return null;
        const entry: LogEntry = {
          id: uid("log-"),
          typeId: type.id,
          ts: new Date().toISOString(),
          priceAtLog: type.pricePerStick,
        };
        set((s) => ({
          logs: [...s.logs, entry],
          // selecting/logging a type makes it the one-press default
          settings: { ...s.settings, defaultTypeId: type.id },
        }));
        return entry.id;
      },

      removeLog: (id) =>
        set((s) => ({ logs: s.logs.filter((l) => l.id !== id) })),

      addType: (input) => {
        const id = uid("type-");
        const type: CigType = {
          ...input,
          id,
          archived: false,
          createdAt: new Date().toISOString(),
        };
        set((s) => ({
          types: [...s.types, type],
          settings: {
            ...s.settings,
            defaultTypeId: s.settings.defaultTypeId ?? id,
          },
        }));
        return id;
      },

      updateType: (id, patch) =>
        set((s) => ({
          types: s.types.map((t) => (t.id === id ? { ...t, ...patch } : t)),
        })),

      archiveType: (id, archived) =>
        set((s) => {
          const types = s.types.map((t) =>
            t.id === id ? { ...t, archived } : t,
          );
          let defaultTypeId = s.settings.defaultTypeId;
          if (archived && defaultTypeId === id) {
            defaultTypeId = types.find((t) => !t.archived)?.id ?? null;
          }
          return { types, settings: { ...s.settings, defaultTypeId } };
        }),

      deleteType: (id) =>
        set((s) => {
          const types = s.types.filter((t) => t.id !== id);
          const logs = s.logs.filter((l) => l.typeId !== id);
          const defaultTypeId =
            s.settings.defaultTypeId === id
              ? (types.find((t) => !t.archived)?.id ?? null)
              : s.settings.defaultTypeId;
          return { types, logs, settings: { ...s.settings, defaultTypeId } };
        }),

      setSettings: (patch) =>
        set((s) => ({ settings: { ...s.settings, ...patch } })),

      setDefaultType: (id) =>
        set((s) => ({ settings: { ...s.settings, defaultTypeId: id } })),

      replaceAll: (data) =>
        set(() => ({
          types: data.types,
          logs: data.logs,
          settings: data.settings,
        })),

      mergeData: (data) =>
        set((s) => {
          const typeIds = new Set(s.types.map((t) => t.id));
          const logIds = new Set(s.logs.map((l) => l.id));
          const types = [
            ...s.types,
            ...data.types.filter((t) => !typeIds.has(t.id)),
          ];
          const logs = [
            ...s.logs,
            ...data.logs.filter((l) => !logIds.has(l.id)),
          ].sort((a, b) => a.ts.localeCompare(b.ts));
          return { types, logs };
        }),

      clearAll: () => set(() => seedData()),
    }),
    {
      name: STORAGE_KEY,
      version: SCHEMA_VERSION,
      storage: createJSONStorage(() => localStorage),
      // We control hydration manually to avoid SSR/static-export mismatches.
      skipHydration: true,
      // Deep-merge settings so new fields (e.g. musicOn) get their defaults
      // when an older persisted payload doesn't include them yet.
      merge: (persisted, current) => {
        const p = persisted as Partial<typeof current>;
        return {
          ...current,
          ...p,
          settings: { ...current.settings, ...(p.settings ?? {}) },
        };
      },
      partialize: (s) => ({
        types: s.types,
        logs: s.logs,
        settings: s.settings,
      }),
      // After loading from storage: if it was genuinely empty (first run), seed
      // the example cigarettes. Never seeds over existing data.
      onRehydrateStorage: () => (state) => {
        if (state && state.types.length === 0 && state.logs.length === 0) {
          useStore.setState(seedData());
        }
      },
    },
  ),
);

/** Snapshot of just the persistable data — used by export. */
export function selectAppData(s: StoreState): AppData {
  return { types: s.types, logs: s.logs, settings: s.settings };
}
