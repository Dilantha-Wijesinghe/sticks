"use client";

import { useEffect, useRef } from "react";
import { useSettings } from "@/store/hooks";
import { music } from "./music";

/**
 * Syncs the chiptune engine with Zustand music settings.
 * Must be called once, high in the tree (AppFrame).
 * Handles the browser autoplay gate: music only starts after first user tap.
 */
export function useMusic() {
  const settings = useSettings();
  // Keep a ref so the pointerdown handler reads fresh values without stale closure
  const settingsRef = useRef(settings);
  settingsRef.current = settings;

  // Register one-time interaction gate for browser autoplay policy
  useEffect(() => {
    function onFirstInteraction() {
      if (settingsRef.current.musicOn) {
        music.start(settingsRef.current.musicVolume);
      }
    }
    document.addEventListener("pointerdown", onFirstInteraction, { once: true });
    return () => {
      document.removeEventListener("pointerdown", onFirstInteraction);
      music.stop();
    };
  }, []); // intentionally one-time

  // Volume changes take effect immediately (even while playing)
  useEffect(() => {
    music.setVolume(settings.musicVolume);
  }, [settings.musicVolume]);

  // Toggle on/off after the initial mount (gate already set above)
  const isMounted = useRef(false);
  useEffect(() => {
    if (!isMounted.current) {
      isMounted.current = true;
      return;
    }
    if (settings.musicOn) {
      music.start(settings.musicVolume);
    } else {
      music.stop();
    }
  }, [settings.musicOn]); // eslint-disable-line react-hooks/exhaustive-deps
}
