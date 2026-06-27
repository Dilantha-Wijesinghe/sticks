import type { AppData, CigType, Settings } from "@/types";

/** Two example cigarette types so a first-run user has something to log. */
export const SEED_TYPES: CigType[] = [
  {
    id: "seed-reds",
    name: "Reds",
    brand: "",
    color: "#f1e7d0",
    accentColor: "#d2452f",
    pattern: "classic",
    pricePerStick: 75,
    archived: false,
    createdAt: "2024-01-01T00:00:00.000Z",
  },
  {
    id: "seed-menthol",
    name: "Menthol",
    brand: "",
    color: "#eaf3ec",
    accentColor: "#2e9e6b",
    pattern: "menthol",
    pricePerStick: 80,
    archived: false,
    createdAt: "2024-01-01T00:00:00.000Z",
  },
];

export const DEFAULT_SETTINGS: Settings = {
  currency: "LKR",
  weekStartsOn: 1,
  theme: "paper",
  defaultTypeId: "seed-reds",
  soundOn: false,
  hapticsOn: true,
  musicOn: true,
  musicVolume: 0.15,
};

export function seedData(): AppData {
  return {
    types: SEED_TYPES.map((t) => ({ ...t })),
    logs: [],
    settings: { ...DEFAULT_SETTINGS },
  };
}

/**
 * Empty starting state. The persisted store is initialized with THIS (not the
 * seed) so that a stray write can never clobber real localStorage with
 * seed-looking data. Genuinely-new users are seeded after rehydration — see the
 * store's `onRehydrateStorage` hook.
 */
export function emptyData(): AppData {
  return { types: [], logs: [], settings: { ...DEFAULT_SETTINGS } };
}
