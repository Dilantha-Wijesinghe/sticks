"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";

export interface CounterProps {
  value: number;
  className?: string;
}

/** Big pixel number that pops whenever the value changes. */
export function Counter({ value, className }: CounterProps) {
  const [popKey, setPopKey] = useState(0);
  const prev = useRef(value);

  useEffect(() => {
    if (prev.current !== value) {
      prev.current = value;
      setPopKey((k) => k + 1);
    }
  }, [value]);

  return (
    <span
      key={popKey}
      className={cn(
        "inline-block font-pixel tabular-nums anim-count-pop",
        className,
      )}
    >
      {value}
    </span>
  );
}
