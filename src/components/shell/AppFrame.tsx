"use client";

import { useHydrated } from "@/store/useHydrated";
import { useSettings } from "@/store/hooks";
import { useStore } from "@/store/store";
import { useMusic } from "@/lib/useMusic";
import { Icon } from "@/components/visuals/icons";
import { ThemeSync } from "./ThemeSync";
import { Splash } from "./Splash";
import { PixelTabBar } from "./PixelTabBar";
import { Logo } from "./Logo";

/** Mounts after hydration — calls the music hook with real persisted settings. */
function MusicController() {
  useMusic();
  return null;
}

/**
 * App shell: theme sync + hydration gate + header/main/tabbar chrome.
 * Children (route pages) only mount after rehydration, so they always read
 * real persisted data and never cause a hydration mismatch.
 */
export function AppFrame({ children }: { children: React.ReactNode }) {
  const hydrated = useHydrated();

  return (
    <>
      <ThemeSync />
      {!hydrated ? (
        <Splash />
      ) : (
        <>
          <MusicController />
          <div className="flex-1 flex flex-col min-h-full">
            <AppHeader />
            <main className="flex-1 w-full max-w-md mx-auto px-4 pt-4 pb-6">
              {children}
            </main>
            <PixelTabBar />
          </div>
        </>
      )}
    </>
  );
}

function AppHeader() {
  const settings = useSettings();
  const setSettings = useStore((s) => s.setSettings);

  return (
    <header className="sticky top-0 z-20 bg-surface/95 backdrop-blur border-b-[3px] border-ink">
      <div className="max-w-md mx-auto flex items-center gap-2.5 px-4 py-2.5">
        <div className="anim-float">
          <Logo pixel={3} />
        </div>
        <span className="font-pixel text-lg uppercase tracking-widest flex-1">
          Sticks
        </span>
        <button
          onClick={() => setSettings({ musicOn: !settings.musicOn })}
          className={`pixel-box-sm pixel-press-sm p-1.5 ${settings.musicOn ? "text-ember" : "text-ink"}`}
          aria-label={settings.musicOn ? "Mute background music" : "Unmute background music"}
          title={settings.musicOn ? "Music on" : "Music off"}
        >
          <Icon name={settings.musicOn ? "music" : "musicOff"} pixel={2} />
        </button>
      </div>
    </header>
  );
}
