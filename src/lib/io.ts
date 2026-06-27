import { format } from "date-fns";
import type { AppData, ExportFile } from "@/types";
import { SCHEMA_VERSION } from "@/store/storage";

/** Serialize app data into a downloadable backup file. */
export function downloadBackup(data: AppData) {
  const payload: ExportFile = {
    app: "sticks",
    schemaVersion: SCHEMA_VERSION,
    exportedAt: new Date().toISOString(),
    data,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `sticks-backup-${format(new Date(), "yyyy-MM-dd")}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  // give the download a tick before revoking
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Read a File's text contents (for import). */
export function readFileText(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result ?? ""));
    reader.onerror = () => reject(new Error("Couldn't read that file."));
    reader.readAsText(file);
  });
}
