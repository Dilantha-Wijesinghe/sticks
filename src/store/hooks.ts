"use client";

import { useMemo } from "react";
import type { CigType } from "@/types";
import { useStore } from "./store";

/** All settings. */
export const useSettings = () => useStore((s) => s.settings);

/** All types (incl. archived). */
export const useAllTypes = () => useStore((s) => s.types);

/** All log entries. */
export const useLogs = () => useStore((s) => s.logs);

/** Non-archived types, sorted by creation. Memoized to keep a stable ref. */
export function useActiveTypes(): CigType[] {
  const types = useStore((s) => s.types);
  return useMemo(() => types.filter((t) => !t.archived), [types]);
}

/** Lookup map id → type (incl. archived), for resolving log entries. */
export function useTypeMap(): Map<string, CigType> {
  const types = useStore((s) => s.types);
  return useMemo(() => new Map(types.map((t) => [t.id, t])), [types]);
}

/** The current one-press default type, if any. */
export function useDefaultType(): CigType | undefined {
  const types = useStore((s) => s.types);
  const defaultTypeId = useStore((s) => s.settings.defaultTypeId);
  return useMemo(
    () =>
      types.find((t) => t.id === defaultTypeId && !t.archived) ??
      types.find((t) => !t.archived),
    [types, defaultTypeId],
  );
}
