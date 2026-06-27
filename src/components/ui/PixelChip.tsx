"use client";

import { cn } from "@/lib/cn";

export interface PixelChipProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  active?: boolean;
}

/** Selectable pill (square, of course) used for type quick-select and ranges. */
export function PixelChip({
  active,
  className,
  children,
  ...props
}: PixelChipProps) {
  return (
    <button
      type="button"
      aria-pressed={active}
      className={cn(
        "inline-flex items-center gap-2 px-3 py-2 font-pixel text-xs uppercase select-none",
        "border-2 pixel-press-sm",
        active
          ? "bg-ink text-bg border-ink shadow-[3px_3px_0_0_var(--color-ember)]"
          : "bg-surface text-ink border-ink shadow-[3px_3px_0_0_var(--color-ink)]",
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}
