import { z } from "zod";
import type { AppData } from "@/types";
import { DEFAULT_SETTINGS } from "@/store/seed";

const PatternSchema = z
  .enum(["classic", "menthol", "slim", "clove", "roll"])
  .catch("classic");

const CigTypeSchema = z.object({
  id: z.string(),
  name: z.string(),
  brand: z.string().optional(),
  color: z.string(),
  accentColor: z.string(),
  pattern: PatternSchema,
  pricePerStick: z.number().finite().nonnegative(),
  archived: z.boolean(),
  createdAt: z.string(),
});

const LogEntrySchema = z.object({
  id: z.string(),
  typeId: z.string(),
  ts: z.string(),
  priceAtLog: z.number().finite().nonnegative(),
  note: z.string().optional(),
});

// Settings are parsed leniently then merged with defaults, so older/partial
// exports still import cleanly.
const SettingsSchema = z
  .object({
    currency: z.enum(["LKR", "USD", "EUR", "GBP", "INR", "AUD"]).catch("LKR"),
    weekStartsOn: z
      .union([z.literal(0), z.literal(1)])
      .catch(1),
    theme: z.enum(["paper", "crt"]).catch("paper"),
    defaultTypeId: z.string().nullable().catch(null),
    soundOn: z.boolean().catch(false),
    hapticsOn: z.boolean().catch(true),
    musicOn: z.boolean().catch(true),
    musicVolume: z.number().min(0).max(1).catch(0.15),
  })
  .partial();

const AppDataSchema = z.object({
  types: z.array(CigTypeSchema),
  logs: z.array(LogEntrySchema),
  settings: SettingsSchema.optional(),
});

const ExportFileSchema = z.object({
  app: z.literal("sticks").optional(),
  schemaVersion: z.number().optional(),
  exportedAt: z.string().optional(),
  data: AppDataSchema,
});

export interface ParseResult {
  ok: boolean;
  data?: AppData;
  error?: string;
}

/** Parse + validate an export file's text into normalized AppData. */
export function parseExport(text: string): ParseResult {
  let json: unknown;
  try {
    json = JSON.parse(text);
  } catch {
    return { ok: false, error: "That file isn't valid JSON." };
  }

  // Accept either the wrapped export file or a bare AppData object.
  const wrapped = ExportFileSchema.safeParse(json);
  const bare = wrapped.success ? null : AppDataSchema.safeParse(json);

  const parsed = wrapped.success
    ? wrapped.data.data
    : bare && bare.success
      ? bare.data
      : null;

  if (!parsed) {
    return {
      ok: false,
      error: "This doesn't look like a Sticks backup file.",
    };
  }

  const data: AppData = {
    types: parsed.types,
    logs: parsed.logs,
    settings: { ...DEFAULT_SETTINGS, ...(parsed.settings ?? {}) },
  };
  return { ok: true, data };
}
