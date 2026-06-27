"use client";

import { useState } from "react";
import type { CigPattern, CigType, CurrencyCode } from "@/types";
import { CIG_PATTERNS } from "@/types";
import { StickSprite } from "@/components/visuals/CigSprites";
import { PixelButton } from "@/components/ui/PixelButton";
import { PixelChip } from "@/components/ui/PixelChip";
import { currencySymbol } from "@/lib/currency";
import { cn } from "@/lib/cn";

const PAPER_PRESETS = ["#f1e7d0", "#eaf3ec", "#f4d9d2", "#e6e0f0", "#cdb89a", "#3a342f"];
const ACCENT_PRESETS = ["#d2452f", "#2e9e6b", "#3b74c4", "#e0a32b", "#9b59b6", "#1e1b18"];

export interface CigDraft {
  name: string;
  brand: string;
  color: string;
  accentColor: string;
  pattern: CigPattern;
  pricePerStick: number;
}

export function emptyDraft(): CigDraft {
  return {
    name: "",
    brand: "",
    color: "#f1e7d0",
    accentColor: "#d2452f",
    pattern: "classic",
    pricePerStick: 75,
  };
}

export function draftFromType(t: CigType): CigDraft {
  return {
    name: t.name,
    brand: t.brand ?? "",
    color: t.color,
    accentColor: t.accentColor,
    pattern: t.pattern,
    pricePerStick: t.pricePerStick,
  };
}

function Swatches({
  value,
  presets,
  onChange,
  label,
}: {
  value: string;
  presets: string[];
  onChange: (c: string) => void;
  label: string;
}) {
  return (
    <div>
      <span className="font-pixel text-[10px] uppercase text-muted">{label}</span>
      <div className="flex items-center gap-2 mt-1.5 flex-wrap">
        {presets.map((c) => (
          <button
            key={c}
            type="button"
            aria-label={`${label} ${c}`}
            onClick={() => onChange(c)}
            className={cn(
              "w-7 h-7 border-2 border-ink pixel-press-sm",
              value.toLowerCase() === c.toLowerCase() &&
                "shadow-[0_0_0_2px_var(--color-ember)]",
            )}
            style={{ background: c }}
          />
        ))}
        <label className="w-7 h-7 border-2 border-ink relative overflow-hidden cursor-pointer">
          <span
            className="absolute inset-0"
            style={{ background: value }}
            aria-hidden
          />
          <input
            type="color"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className="absolute inset-0 opacity-0 cursor-pointer"
            aria-label={`Custom ${label}`}
          />
        </label>
      </div>
    </div>
  );
}

export function CigForm({
  initial,
  currency,
  onSave,
  onCancel,
}: {
  initial: CigDraft;
  currency: CurrencyCode;
  onSave: (d: CigDraft) => void;
  onCancel: () => void;
}) {
  const [draft, setDraft] = useState<CigDraft>(initial);
  const set = <K extends keyof CigDraft>(k: K, v: CigDraft[K]) =>
    setDraft((d) => ({ ...d, [k]: v }));

  const previewType: CigType = {
    id: "preview",
    name: draft.name || "Preview",
    color: draft.color,
    accentColor: draft.accentColor,
    pattern: draft.pattern,
    pricePerStick: draft.pricePerStick,
    archived: false,
    createdAt: "",
  };

  const valid = draft.name.trim().length > 0 && draft.pricePerStick >= 0;

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (valid) onSave({ ...draft, name: draft.name.trim() });
      }}
      className="flex flex-col gap-4"
    >
      {/* Live preview */}
      <div className="pixel-inset bg-surface-2 grid place-items-center py-6">
        <StickSprite type={previewType} lit pixel={6} />
      </div>

      <label className="flex flex-col gap-1">
        <span className="font-pixel text-[10px] uppercase text-muted">Name</span>
        <input
          value={draft.name}
          onChange={(e) => set("name", e.target.value)}
          placeholder="e.g. Reds"
          maxLength={24}
          autoFocus
          className="pixel-box-sm bg-surface px-3 py-2 text-sm"
        />
      </label>

      <label className="flex flex-col gap-1">
        <span className="font-pixel text-[10px] uppercase text-muted">
          Price per stick ({currencySymbol(currency)})
        </span>
        <input
          type="number"
          min={0}
          step="0.01"
          inputMode="decimal"
          value={Number.isNaN(draft.pricePerStick) ? "" : draft.pricePerStick}
          onChange={(e) => set("pricePerStick", parseFloat(e.target.value))}
          className="pixel-box-sm bg-surface px-3 py-2 text-sm"
        />
      </label>

      <div>
        <span className="font-pixel text-[10px] uppercase text-muted">Style</span>
        <div className="flex gap-2 mt-1.5 flex-wrap">
          {CIG_PATTERNS.map((p) => (
            <PixelChip
              key={p}
              active={draft.pattern === p}
              onClick={() => set("pattern", p)}
              type="button"
            >
              {p}
            </PixelChip>
          ))}
        </div>
      </div>

      <Swatches
        label="Paper"
        value={draft.color}
        presets={PAPER_PRESETS}
        onChange={(c) => set("color", c)}
      />
      <Swatches
        label="Accent"
        value={draft.accentColor}
        presets={ACCENT_PRESETS}
        onChange={(c) => set("accentColor", c)}
      />

      <div className="flex gap-2 pt-1">
        <PixelButton
          type="button"
          variant="ghost"
          onClick={onCancel}
          className="flex-1"
        >
          Cancel
        </PixelButton>
        <PixelButton
          type="submit"
          variant="primary"
          disabled={!valid}
          className="flex-1"
        >
          Save
        </PixelButton>
      </div>
    </form>
  );
}
