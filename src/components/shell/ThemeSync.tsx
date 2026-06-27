"use client";

import { useEffect } from "react";
import { useSettings } from "@/store/hooks";

/** Keeps <html data-theme> in sync with the persisted theme setting. */
export function ThemeSync() {
  const { theme } = useSettings();
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);
  return null;
}
