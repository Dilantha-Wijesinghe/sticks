"use client";

import { cn } from "@/lib/cn";

/**
 * A short burst of rising pixel smoke. Re-keyed by `burst` so it replays on
 * every log. Purely decorative.
 */
export function SmokePuff({
  burst,
  className,
}: {
  burst: number;
  className?: string;
}) {
  if (burst <= 0) return null;
  const puffs = [0, 1, 2, 3];
  return (
    <div
      key={burst}
      aria-hidden
      className={cn("pointer-events-none absolute", className)}
    >
      {puffs.map((i) => (
        <span
          key={i}
          className="absolute block bg-ash"
          style={{
            left: `${(i - 1.5) * 7}px`,
            bottom: 0,
            width: `${6 - (i % 2)}px`,
            height: `${6 - (i % 2)}px`,
            opacity: 0,
            animation: `puff-rise ${0.9 + i * 0.12}s var(--ease-pop) ${i * 0.06}s forwards`,
          }}
        />
      ))}
    </div>
  );
}
