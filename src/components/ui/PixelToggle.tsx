"use client";

import { cn } from "@/lib/cn";

export interface PixelToggleProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: string;
  id?: string;
}

/** Chunky on/off switch with a sliding pixel knob. */
export function PixelToggle({ checked, onChange, label, id }: PixelToggleProps) {
  return (
    <button
      type="button"
      role="switch"
      id={id}
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={cn(
        "relative h-7 w-14 border-2 border-ink shrink-0 transition-colors duration-150",
        checked ? "bg-ember" : "bg-ink",
      )}
    >
      <span
        className={cn(
          "absolute top-0.5 left-0 h-5 w-5 bg-surface border border-ink transition-transform duration-150",
          checked ? "translate-x-[30px]" : "translate-x-0.5",
        )}
      />
    </button>
  );
}
