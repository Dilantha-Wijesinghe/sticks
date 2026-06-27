"use client";

import { useEffect } from "react";
import { cn } from "@/lib/cn";
import { Icon } from "@/components/visuals/icons";

export interface PixelModalProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  className?: string;
}

/**
 * Mobile-first sheet: slides up from the bottom on phones, centers on larger
 * screens. Closes on backdrop click and Escape.
 */
export function PixelModal({
  open,
  onClose,
  title,
  children,
  className,
}: PixelModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <button
        aria-label="Close"
        className="absolute inset-0 bg-ink/40"
        onClick={onClose}
      />
      <div
        className={cn(
          "relative w-full sm:max-w-md max-h-[88vh] overflow-y-auto",
          "bg-surface border-t-[3px] sm:border-[3px] border-ink sm:m-4",
          "sm:shadow-[6px_6px_0_0_var(--color-ink)]",
          "animate-[drop-in_0.22s_var(--ease-pop)]",
          className,
        )}
      >
        <div className="flex items-center justify-between gap-3 px-4 py-3 border-b-2 border-hairline sticky top-0 bg-surface z-10">
          <h2 className="font-pixel text-sm uppercase">{title}</h2>
          <button
            onClick={onClose}
            aria-label="Close"
            className="p-1 text-muted hover:text-ink pixel-press-sm"
          >
            <Icon name="close" pixel={2} />
          </button>
        </div>
        <div className="p-4">{children}</div>
      </div>
    </div>
  );
}
