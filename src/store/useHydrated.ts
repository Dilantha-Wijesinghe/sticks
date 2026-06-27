"use client";

import { useEffect, useState } from "react";
import { useStore } from "./store";

/**
 * Gates rendering of persisted data until the Zustand store has rehydrated from
 * localStorage. Starts `false` so the server-prerendered HTML and the first
 * client render both show the splash (no hydration mismatch); the persist API
 * is only touched inside the effect, which never runs during static export.
 *
 * `rehydrate()` is called on every mount (it's idempotent — it just re-reads
 * localStorage). We intentionally do NOT guard it behind a module-level flag:
 * such a guard could leave a freshly-created store (e.g. after dev HMR) un-
 * hydrated, which previously let an empty store overwrite real saved data.
 */
export function useHydrated(): boolean {
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const p = useStore.persist;
    if (!p) {
      setHydrated(true);
      return;
    }
    const unsub = p.onFinishHydration(() => setHydrated(true));
    void p.rehydrate();
    if (p.hasHydrated()) setHydrated(true);
    // If rehydration errors silently (e.g. storage throws), onFinishHydration
    // never fires in Zustand v5. This timer ensures we never stay on the Splash.
    const timer = setTimeout(() => setHydrated(true), 150);
    return () => {
      unsub();
      clearTimeout(timer);
    };
  }, []);

  return hydrated;
}
