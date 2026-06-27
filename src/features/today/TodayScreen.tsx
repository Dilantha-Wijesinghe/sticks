"use client";

import { useMemo, useState } from "react";
import { useStore } from "@/store/store";
import {
  useLogs,
  useTypeMap,
  useActiveTypes,
  useDefaultType,
  useSettings,
} from "@/store/hooks";
import { entriesOnDay, summarize } from "@/lib/stats";
import { dayKey, dayLabel } from "@/lib/date";
import { formatMoney } from "@/lib/currency";
import { haptic, blip } from "@/lib/feedback";
import { useLongPress } from "@/lib/useLongPress";
import { Ashtray } from "@/components/visuals/Ashtray";
import { StickSprite } from "@/components/visuals/CigSprites";
import { Counter } from "@/components/ui/Counter";
import { PixelChip } from "@/components/ui/PixelChip";
import { PixelModal } from "@/components/ui/PixelModal";
import { Icon } from "@/components/visuals/icons";

export function TodayScreen() {
  const logs = useLogs();
  const typeMap = useTypeMap();
  const activeTypes = useActiveTypes();
  const defaultType = useDefaultType();
  const settings = useSettings();

  const logCig = useStore((s) => s.logCig);
  const removeLog = useStore((s) => s.removeLog);
  const setDefaultType = useStore((s) => s.setDefaultType);

  const [burst, setBurst] = useState(0);
  const [pickerOpen, setPickerOpen] = useState(false);

  const todayKey = dayKey(Date.now());
  const todays = useMemo(
    () =>
      entriesOnDay(logs, todayKey).sort((a, b) => a.ts.localeCompare(b.ts)),
    [logs, todayKey],
  );
  const summary = useMemo(() => summarize(todays), [todays]);

  function doLog(typeId?: string) {
    const id = logCig(typeId);
    if (!id) return;
    setBurst((b) => b + 1);
    haptic(settings.hapticsOn);
    blip(settings.soundOn);
  }

  const longPress = useLongPress(
    () => doLog(),
    () => activeTypes.length > 1 && setPickerOpen(true),
  );

  const noTypes = activeTypes.length === 0;

  return (
    <div className="flex flex-col gap-4">
      {/* Heading + today's totals */}
      <div className="flex items-end justify-between gap-3">
        <div>
          <h1 className="font-pixel text-sm uppercase tracking-wide text-muted">
            {dayLabel(Date.now())}
          </h1>
          <div className="flex items-baseline gap-2 mt-1">
            <Counter value={summary.count} className="text-5xl text-ember" />
            <span className="font-pixel text-sm uppercase text-muted">
              {summary.count === 1 ? "stick" : "sticks"}
            </span>
          </div>
        </div>
        <div className="text-right">
          <div className="font-pixel text-[10px] uppercase text-muted">spent</div>
          <div className="font-pixel text-xl">
            {formatMoney(summary.cost, settings.currency)}
          </div>
        </div>
      </div>

      {/* The ashtray */}
      <Ashtray
        logs={todays}
        typeMap={typeMap}
        burst={burst}
        onUndo={removeLog}
      />

      {/* Quick-select chips */}
      {activeTypes.length > 0 && (
        <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1">
          {activeTypes.map((t) => (
            <PixelChip
              key={t.id}
              active={defaultType?.id === t.id}
              onClick={() => setDefaultType(t.id)}
              className="shrink-0"
            >
              <StickSprite type={t} pixel={2} />
              {t.name}
            </PixelChip>
          ))}
        </div>
      )}

      {/* Big log button (tap = log default · long-press = choose) */}
      {noTypes ? (
        <div className="pixel-box-sm bg-surface p-4 text-center text-muted">
          No cigarettes set up yet. Add one in the{" "}
          <span className="font-pixel uppercase text-ink">Cigs</span> tab to
          start logging.{" "}
          <span className="anim-blink" aria-hidden>█</span>
        </div>
      ) : (
        <button
          {...longPress}
          aria-label={`Log one ${defaultType?.name ?? "cigarette"}`}
          className="pixel-box pixel-press bg-ember text-white py-6 flex flex-col items-center gap-1 touch-none"
        >
          <span className="flex items-center gap-3">
            <Icon name="plus" pixel={3} />
            <span className="font-pixel text-xl uppercase tracking-wide">
              Smoke one
            </span>
          </span>
          <span className="font-pixel text-[10px] uppercase opacity-90">
            {defaultType?.name}
            {activeTypes.length > 1 ? " · hold to choose" : ""}
          </span>
        </button>
      )}

      {summary.count > 0 && (
        <p className="text-center text-xs text-muted">
          Tap a butt in the ashtray to undo it.
        </p>
      )}

      {/* Type picker (long-press) */}
      <PixelModal
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        title="Smoke which one?"
      >
        <ul className="flex flex-col gap-2">
          {activeTypes.map((t) => (
            <li key={t.id}>
              <button
                onClick={() => {
                  doLog(t.id);
                  setPickerOpen(false);
                }}
                className="w-full pixel-box-sm bg-surface pixel-press-sm flex items-center gap-3 p-3 text-left"
              >
                <StickSprite type={t} lit pixel={3} />
                <span className="flex-1">
                  <span className="font-pixel text-sm uppercase">{t.name}</span>
                  <span className="block text-xs text-muted">
                    {formatMoney(t.pricePerStick, settings.currency)} each
                  </span>
                </span>
                <Icon name="plus" pixel={2} />
              </button>
            </li>
          ))}
        </ul>
      </PixelModal>
    </div>
  );
}
