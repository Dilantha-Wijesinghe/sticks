"use client";

import { useMemo, useState } from "react";
import type { CigType } from "@/types";
import { useAllTypes, useLogs, useSettings } from "@/store/hooks";
import { useStore } from "@/store/store";
import { formatMoney } from "@/lib/currency";
import { StickSprite } from "@/components/visuals/CigSprites";
import { PixelButton } from "@/components/ui/PixelButton";
import { PixelModal } from "@/components/ui/PixelModal";
import { Icon } from "@/components/visuals/icons";
import {
  CigForm,
  emptyDraft,
  draftFromType,
  type CigDraft,
} from "./CigForm";

type Editing = { mode: "new" } | { mode: "edit"; type: CigType } | null;

export function CigarettesScreen() {
  const types = useAllTypes();
  const logs = useLogs();
  const settings = useSettings();

  const addType = useStore((s) => s.addType);
  const updateType = useStore((s) => s.updateType);
  const archiveType = useStore((s) => s.archiveType);
  const deleteType = useStore((s) => s.deleteType);
  const setDefaultType = useStore((s) => s.setDefaultType);

  const [editing, setEditing] = useState<Editing>(null);
  const [confirmDelete, setConfirmDelete] = useState<CigType | null>(null);

  const logCounts = useMemo(() => {
    const m = new Map<string, number>();
    for (const l of logs) m.set(l.typeId, (m.get(l.typeId) ?? 0) + 1);
    return m;
  }, [logs]);

  const active = types.filter((t) => !t.archived);
  const archived = types.filter((t) => t.archived);
  const cur = settings.currency;

  function handleSave(d: CigDraft) {
    if (editing?.mode === "edit") {
      updateType(editing.type.id, d);
    } else {
      addType(d);
    }
    setEditing(null);
  }

  function handleDelete(t: CigType) {
    deleteType(t.id);
    setConfirmDelete(null);
  }

  const renderRow = (t: CigType) => {
    const count = logCounts.get(t.id) ?? 0;
    const isDefault = settings.defaultTypeId === t.id;
    return (
      <li key={t.id} className="pixel-box-sm bg-surface p-3 flex flex-col gap-3">
        <div className="flex items-center gap-3">
          <StickSprite type={t} lit={!t.archived} pixel={3} />
          <div className="flex-1 min-w-0">
            <div className="font-pixel text-sm uppercase truncate flex items-center gap-2">
              {t.name}
              {isDefault && (
                <span className="text-[8px] bg-ember text-white px-1 py-0.5">
                  DEFAULT
                </span>
              )}
            </div>
            <div className="text-xs text-muted">
              {formatMoney(t.pricePerStick, cur)} each · {count} logged
            </div>
          </div>
        </div>
        <div className="flex gap-2 flex-wrap">
          {!t.archived && !isDefault && (
            <PixelButton size="sm" onClick={() => setDefaultType(t.id)}>
              Set default
            </PixelButton>
          )}
          <PixelButton
            size="sm"
            onClick={() => setEditing({ mode: "edit", type: t })}
          >
            <Icon name="edit" pixel={2} /> Edit
          </PixelButton>
          <PixelButton
            size="sm"
            onClick={() => archiveType(t.id, !t.archived)}
          >
            {t.archived ? "Restore" : "Archive"}
          </PixelButton>
          <PixelButton
            size="sm"
            variant="danger"
            onClick={() => setConfirmDelete(t)}
          >
            <Icon name="trash" pixel={2} />
          </PixelButton>
        </div>
      </li>
    );
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h1 className="font-pixel text-lg uppercase tracking-wide">Cigs</h1>
        <PixelButton variant="primary" onClick={() => setEditing({ mode: "new" })}>
          <Icon name="plus" pixel={2} /> New
        </PixelButton>
      </div>

      {active.length === 0 && archived.length === 0 ? (
        <div className="pixel-box-sm bg-surface p-6 text-center text-muted">
          No cigarettes yet. Tap <span className="font-pixel uppercase">New</span>{" "}
          to create one.{" "}
          <span className="anim-blink" aria-hidden>█</span>
        </div>
      ) : (
        <ul className="flex flex-col gap-3">{active.map(renderRow)}</ul>
      )}

      {archived.length > 0 && (
        <details className="mt-1">
          <summary className="font-pixel text-[10px] uppercase text-muted cursor-pointer">
            Archived ({archived.length})
          </summary>
          <ul className="flex flex-col gap-3 mt-3">{archived.map(renderRow)}</ul>
        </details>
      )}

      {/* Add / edit form */}
      <PixelModal
        open={editing !== null}
        onClose={() => setEditing(null)}
        title={editing?.mode === "edit" ? "Edit cigarette" : "New cigarette"}
      >
        {editing && (
          <CigForm
            initial={
              editing.mode === "edit" ? draftFromType(editing.type) : emptyDraft()
            }
            currency={cur}
            onSave={handleSave}
            onCancel={() => setEditing(null)}
          />
        )}
      </PixelModal>

      {/* Delete confirm */}
      <PixelModal
        open={confirmDelete !== null}
        onClose={() => setConfirmDelete(null)}
        title="Delete cigarette?"
      >
        {confirmDelete && (
          <div className="flex flex-col gap-4">
            <p className="text-sm">
              Delete <span className="font-pixel uppercase">{confirmDelete.name}</span>
              {(logCounts.get(confirmDelete.id) ?? 0) > 0 && (
                <>
                  {" "}
                  and its {logCounts.get(confirmDelete.id)} logged stick
                  {logCounts.get(confirmDelete.id) === 1 ? "" : "s"}
                </>
              )}
              ? This can&apos;t be undone. To keep history, archive instead.
            </p>
            <div className="flex gap-2">
              <PixelButton
                variant="ghost"
                onClick={() => setConfirmDelete(null)}
                className="flex-1"
              >
                Cancel
              </PixelButton>
              <PixelButton
                variant="primary"
                onClick={() => handleDelete(confirmDelete)}
                className="flex-1 !bg-ember-deep"
              >
                Delete
              </PixelButton>
            </div>
          </div>
        )}
      </PixelModal>
    </div>
  );
}
