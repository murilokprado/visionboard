"use client";

import { itemFromPayload } from "./factory";
import { useLang } from "./i18n";
import { boardCenter } from "./stage";
import { useBoard } from "./store";
import type { DragPayload, Upload } from "./types";
import { fileToUpload } from "./upload";

/** Add something from the sidebar. If an empty photo slot is selected, a photo fills it instead. */
export function addPayload(p: DragPayload, at?: { x: number; y: number }) {
  if (p.kind === "pexels") {
    void importPexelsPhoto(p.id).then((up) => up && addPayload({ kind: "upload", uploadId: up.id }, at));
    return;
  }
  const s = useBoard.getState();
  if (p.kind === "upload" && !at) {
    const sel = s.items.find((i) => i.id === s.selectedIds[0]);
    if (s.selectedIds.length === 1 && sel?.type === "photo" && !sel.src) {
      const up = s.uploads.find((u) => u.id === p.uploadId);
      if (up) {
        s.updateItem(sel.id, { src: up.src });
        return;
      }
    }
  }
  const pos = at ?? boardCenter();
  const item = itemFromPayload(p, pos.x, pos.y, useLang.getState().lang, s.uploads);
  if (item) s.addItem(item);
}

export function fillSlot(slotId: string, up: Upload) {
  useBoard.getState().updateItem(slotId, { src: up.src });
}

const importing = new Map<number, Promise<Upload | null>>();

/**
 * Download a Pexels photo through our own API route (the key stays on the server),
 * then run it through the normal upload pipeline: type/size checks, downscale, and
 * re-encode to a data URL, so it behaves exactly like a photo from the user's device.
 */
export function importPexelsPhoto(id: number): Promise<Upload | null> {
  const pending = importing.get(id);
  if (pending) return pending;
  const job = (async () => {
    try {
      const res = await fetch(`/api/photos/${id}`);
      if (!res.ok) return null;
      const blob = await res.blob();
      const up = await fileToUpload(new File([blob], `pexels-${id}.jpg`, { type: blob.type }));
      if (up) useBoard.getState().addUploads([up]);
      return up;
    } catch {
      return null;
    } finally {
      importing.delete(id);
    }
  })();
  importing.set(id, job);
  return job;
}
