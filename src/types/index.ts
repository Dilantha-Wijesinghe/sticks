/**
 * Core domain models for Sticks. Everything is plain JSON-serializable data
 * so the entire app state round-trips cleanly through export/import.
 */

/** Visual style of a cigarette sprite. Drives the StickSprite rendering. */
export type CigPattern = "classic" | "menthol" | "slim" | "clove" | "roll";

export const CIG_PATTERNS: CigPattern[] = [
  "classic",
  "menthol",
  "slim",
  "clove",
  "roll",
];

export type ThemeName = "paper" | "crt";

export type CurrencyCode = "LKR" | "USD" | "EUR" | "GBP" | "INR" | "AUD";

/** A configurable kind of cigarette the user can log. */
export interface CigType {
  id: string;
  name: string;
  brand?: string;
  /** Wrapper / paper colour (hex). */
  color: string;
  /** Band / filter accent colour (hex). */
  accentColor: string;
  pattern: CigPattern;
  /** Price of a single stick, in the current currency. */
  pricePerStick: number;
  archived: boolean;
  createdAt: string; // ISO
}

/** A single smoked cigarette. */
export interface LogEntry {
  id: string;
  typeId: string;
  ts: string; // ISO timestamp (now-stamped)
  /** Snapshot of pricePerStick at log time so history stays accurate. */
  priceAtLog: number;
  note?: string;
}

export interface Settings {
  currency: CurrencyCode;
  weekStartsOn: 0 | 1; // 0 = Sunday, 1 = Monday
  theme: ThemeName;
  /** Type used for one-press logging. */
  defaultTypeId: string | null;
  soundOn: boolean;
  hapticsOn: boolean;
  musicOn: boolean;
  musicVolume: number; // 0–1
}

/** The full persisted payload — also the shape of an export file's `state`. */
export interface AppData {
  types: CigType[];
  logs: LogEntry[];
  settings: Settings;
}

/** Versioned export wrapper written to / read from JSON files. */
export interface ExportFile {
  app: "sticks";
  schemaVersion: number;
  exportedAt: string;
  data: AppData;
}
