"use client";

import { useRef, useState } from "react";
import type { AppData } from "@/types";
import { useSettings, useAllTypes, useLogs } from "@/store/hooks";
import { useStore, selectAppData } from "@/store/store";
import { CURRENCY_LIST } from "@/lib/currency";
import { downloadBackup, readFileText } from "@/lib/io";
import { parseExport } from "@/lib/validation";
import { PixelButton } from "@/components/ui/PixelButton";
import { PixelChip } from "@/components/ui/PixelChip";
import { PixelToggle } from "@/components/ui/PixelToggle";
import { PixelModal } from "@/components/ui/PixelModal";
import { Icon } from "@/components/visuals/icons";

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="font-pixel text-[10px] uppercase text-muted">{title}</h2>
      <div className="pixel-box-sm bg-surface p-4 flex flex-col gap-4">
        {children}
      </div>
    </section>
  );
}

function Row({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-sm">{label}</span>
      {children}
    </div>
  );
}

export function SettingsScreen() {
  const settings = useSettings();
  const types = useAllTypes();
  const logs = useLogs();
  const setSettings = useStore((s) => s.setSettings);
  const replaceAll = useStore((s) => s.replaceAll);
  const mergeData = useStore((s) => s.mergeData);
  const clearAll = useStore((s) => s.clearAll);

  const fileRef = useRef<HTMLInputElement>(null);
  const [pendingImport, setPendingImport] = useState<AppData | null>(null);
  const [importError, setImportError] = useState<string | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(null), 2200);
  }

  function handleExport() {
    downloadBackup(selectAppData(useStore.getState()));
    showToast("Backup downloaded");
  }

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = ""; // allow re-importing the same file
    if (!file) return;
    try {
      const text = await readFileText(file);
      const result = parseExport(text);
      if (!result.ok || !result.data) {
        setImportError(result.error ?? "Import failed.");
        return;
      }
      setPendingImport(result.data);
    } catch {
      setImportError("Couldn't read that file.");
    }
  }

  function applyImport(mode: "replace" | "merge") {
    if (!pendingImport) return;
    if (mode === "replace") replaceAll(pendingImport);
    else mergeData(pendingImport);
    setPendingImport(null);
    showToast(mode === "replace" ? "Data replaced" : "Data merged");
  }

  return (
    <div className="flex flex-col gap-6">
      <h1 className="font-pixel text-lg uppercase tracking-wide">Setup</h1>

      <Section title="Currency">
        <div className="flex gap-2 flex-wrap">
          {CURRENCY_LIST.map((c) => (
            <PixelChip
              key={c.code}
              active={settings.currency === c.code}
              onClick={() => setSettings({ currency: c.code })}
            >
              {c.symbol} {c.code}
            </PixelChip>
          ))}
        </div>
      </Section>

      <Section title="Appearance">
        <Row label="Theme">
          <div className="flex gap-2">
            <PixelChip
              active={settings.theme === "paper"}
              onClick={() => setSettings({ theme: "paper" })}
            >
              Paper
            </PixelChip>
            <PixelChip
              active={settings.theme === "crt"}
              onClick={() => setSettings({ theme: "crt" })}
            >
              CRT
            </PixelChip>
          </div>
        </Row>
        <Row label="Week starts on">
          <div className="flex gap-2">
            <PixelChip
              active={settings.weekStartsOn === 1}
              onClick={() => setSettings({ weekStartsOn: 1 })}
            >
              Mon
            </PixelChip>
            <PixelChip
              active={settings.weekStartsOn === 0}
              onClick={() => setSettings({ weekStartsOn: 0 })}
            >
              Sun
            </PixelChip>
          </div>
        </Row>
      </Section>

      <Section title="Feedback">
        <Row label="Haptics (vibrate on log)">
          <PixelToggle
            checked={settings.hapticsOn}
            onChange={(v) => setSettings({ hapticsOn: v })}
            label="Haptics"
          />
        </Row>
        <Row label="Sound (lighter tick)">
          <PixelToggle
            checked={settings.soundOn}
            onChange={(v) => setSettings({ soundOn: v })}
            label="Sound"
          />
        </Row>
        <Row label="Background music">
          <PixelToggle
            checked={settings.musicOn}
            onChange={(v) => setSettings({ musicOn: v })}
            label="Music"
          />
        </Row>
        <div className="flex flex-col gap-2">
          <span className="text-[10px] uppercase text-muted">Volume</span>
          <input
            type="range"
            className="pixel-slider"
            min={0}
            max={100}
            value={Math.round(settings.musicVolume * 100)}
            onChange={(e) =>
              setSettings({ musicVolume: Number(e.target.value) / 100 })
            }
            disabled={!settings.musicOn}
            aria-label="Music volume"
          />
          <div className="flex justify-between text-[9px] text-muted uppercase">
            <span>0%</span>
            <span>{Math.round(settings.musicVolume * 100)}%</span>
            <span>100%</span>
          </div>
        </div>
      </Section>

      <Section title="Your data">
        <p className="text-xs text-muted">
          {types.length} cigarette type{types.length === 1 ? "" : "s"} ·{" "}
          {logs.length} logged stick{logs.length === 1 ? "" : "s"}. Everything is
          stored only on this device.
        </p>
        <div className="flex gap-2">
          <PixelButton onClick={handleExport} className="flex-1">
            <Icon name="download" pixel={2} /> Export
          </PixelButton>
          <PixelButton onClick={() => fileRef.current?.click()} className="flex-1">
            <Icon name="upload" pixel={2} /> Import
          </PixelButton>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            onChange={handleFile}
            className="hidden"
          />
        </div>
      </Section>

      <Section title="Danger zone">
        <PixelButton
          variant="danger"
          onClick={() => setConfirmClear(true)}
          className="w-full"
        >
          <Icon name="trash" pixel={2} /> Reset all data
        </PixelButton>
      </Section>

      <p className="text-center text-[10px] text-muted font-pixel uppercase pt-2">
        Sticks · v1 · made for you
      </p>

      {/* Import mode dialog */}
      <PixelModal
        open={pendingImport !== null}
        onClose={() => setPendingImport(null)}
        title="Import backup"
      >
        {pendingImport && (
          <div className="flex flex-col gap-4">
            <p className="text-sm">
              Found{" "}
              <span className="font-pixel">{pendingImport.types.length}</span>{" "}
              types and{" "}
              <span className="font-pixel">{pendingImport.logs.length}</span>{" "}
              logged sticks. How should they be applied?
            </p>
            <PixelButton variant="primary" onClick={() => applyImport("merge")}>
              Merge with current data
            </PixelButton>
            <PixelButton variant="default" onClick={() => applyImport("replace")}>
              Replace everything
            </PixelButton>
            <p className="text-xs text-muted">
              Merge keeps what you have and adds anything new (matched by id).
              Replace wipes current data first.
            </p>
          </div>
        )}
      </PixelModal>

      {/* Import error */}
      <PixelModal
        open={importError !== null}
        onClose={() => setImportError(null)}
        title="Import failed"
      >
        <p className="text-sm">{importError}</p>
      </PixelModal>

      {/* Clear confirm */}
      <PixelModal
        open={confirmClear}
        onClose={() => setConfirmClear(false)}
        title="Reset all data?"
      >
        <div className="flex flex-col gap-4">
          <p className="text-sm">
            This permanently deletes every logged stick and resets your
            cigarettes to the defaults. Consider exporting a backup first.
          </p>
          <div className="flex gap-2">
            <PixelButton
              variant="ghost"
              onClick={() => setConfirmClear(false)}
              className="flex-1"
            >
              Cancel
            </PixelButton>
            <PixelButton
              variant="primary"
              className="flex-1 !bg-ember-deep"
              onClick={() => {
                clearAll();
                setConfirmClear(false);
                showToast("Data reset");
              }}
            >
              Reset
            </PixelButton>
          </div>
        </div>
      </PixelModal>

      {/* Toast */}
      {toast && (
        <div className="fixed left-1/2 -translate-x-1/2 bottom-24 z-50 bg-ink text-bg font-pixel text-xs uppercase px-4 py-2 anim-drop">
          {toast}
        </div>
      )}
    </div>
  );
}
