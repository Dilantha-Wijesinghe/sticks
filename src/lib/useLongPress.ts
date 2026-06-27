"use client";

import { useCallback, useRef } from "react";

/**
 * Distinguishes a tap from a long-press on one element. Fires `onLongPress`
 * after `ms`; otherwise fires `onTap`.
 *
 * `onTap` is driven from the synthetic `click`, so keyboard activation
 * (Enter/Space) works too. Pointer events only detect the long-press; when one
 * fires, the trailing `click` is suppressed so it doesn't also log.
 */
export function useLongPress(
  onTap: () => void,
  onLongPress: () => void,
  ms = 450,
) {
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const longFired = useRef(false);

  const start = useCallback(() => {
    longFired.current = false;
    timer.current = setTimeout(() => {
      longFired.current = true;
      onLongPress();
    }, ms);
  }, [onLongPress, ms]);

  const clear = useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
  }, []);

  const onClick = useCallback(
    (e: React.MouseEvent) => {
      if (longFired.current) {
        e.preventDefault();
        longFired.current = false;
        return;
      }
      onTap();
    },
    [onTap],
  );

  return {
    onPointerDown: start,
    onPointerUp: clear,
    onPointerLeave: clear,
    onPointerCancel: clear,
    onClick,
  };
}
