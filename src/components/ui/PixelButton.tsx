"use client";

import { forwardRef } from "react";
import { cn } from "@/lib/cn";

type Variant = "primary" | "default" | "ghost" | "danger";
type Size = "sm" | "md" | "lg";

export interface PixelButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
}

const VARIANTS: Record<Variant, string> = {
  primary: "bg-ember text-white",
  default: "bg-surface text-ink",
  ghost: "bg-transparent text-ink border-transparent shadow-none",
  danger: "bg-surface text-ember-deep",
};

const SIZES: Record<Size, string> = {
  sm: "px-3 py-1.5 text-xs gap-1.5",
  md: "px-4 py-2.5 text-sm gap-2",
  lg: "px-5 py-3.5 text-base gap-2.5",
};

export const PixelButton = forwardRef<HTMLButtonElement, PixelButtonProps>(
  function PixelButton(
    { variant = "default", size = "md", className, children, ...props },
    ref,
  ) {
    const chunky = variant !== "ghost";
    return (
      <button
        ref={ref}
        className={cn(
          "inline-flex items-center justify-center font-pixel uppercase tracking-wide select-none",
          "disabled:opacity-40 disabled:pointer-events-none active:cursor-pointer",
          chunky && "pixel-box-sm pixel-press-sm",
          VARIANTS[variant],
          SIZES[size],
          className,
        )}
        {...props}
      >
        {children}
      </button>
    );
  },
);
