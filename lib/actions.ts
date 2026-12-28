"use client";

import { itemFromPayload } from "./factory";
import { useLang } from "./i18n";
import { boardCenter } from "./stage";
import { useBoard } from "./store";
import type { DragPayload, Upload } from "./types";

/** Add something from the sidebar. If an empty photo slot is selected, a photo fills it instead. */
export function addPayload(p: DragPayload, at?: { x: number; y: number }) {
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

