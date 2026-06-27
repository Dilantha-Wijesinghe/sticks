import { cn } from "@/lib/cn";

export interface PixelStatProps {
  label: string;
  value: React.ReactNode;
  sub?: React.ReactNode;
  accent?: boolean;
  compact?: boolean;
  className?: string;
}

/** Compact metric card: small caps label, big pixel value, optional subtext. */
export function PixelStat({
  label,
  value,
  sub,
  accent,
  compact,
  className,
}: PixelStatProps) {
  return (
    <div className={cn("pixel-box-sm bg-surface p-3 overflow-hidden", className)}>
      <div className="font-pixel text-[10px] uppercase tracking-wide text-muted">
        {label}
      </div>
      <div
        className={cn(
          "font-pixel leading-tight mt-1 tabular-nums",
          compact ? "text-sm" : "text-xl",
          accent ? "text-ember" : "text-ink",
        )}
      >
        {value}
      </div>
      {sub ? <div className="text-xs text-muted mt-1">{sub}</div> : null}
    </div>
  );
}
