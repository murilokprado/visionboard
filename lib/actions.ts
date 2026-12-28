"use client";

import { itemFromPayload } from "./factory";
import type { FormatKey } from "./formats";
import { useLang } from "./i18n";
import { confirmDialog } from "./confirm";
import type { TKey } from "./i18n";
import { buildForFormat, TEMPLATES } from "./templates";
import { boardCenter } from "./stage";
import { useBoard } from "./store";
import { uid, type DragPayload, type Item, type PhotoItem, type Upload } from "./types";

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


const readingOrder = (a: Item, b: Item) => a.y - b.y || a.x - b.x;

/**
 * Rebuild the board's template for another format (e.g. its designed story version)
 * and move the photos the user already placed into the new slots, in reading order.
 * Returns false when the board didn't come from a template.
 */
export function relayoutForFormat(format: FormatKey): boolean {
  const s = useBoard.getState();
  const def = TEMPLATES.find((t) => t.id === s.templateId);
  if (!def) return false;
  const photos = s.items
    .filter((i): i is PhotoItem => i.type === "photo" && !!i.src)
    .sort(readingOrder)
    .map((p) => p.src as string);
  const items = buildForFormat(def, useLang.getState().lang, format);
  const slots = items.filter((i): i is PhotoItem => i.type === "photo" && !i.src).sort(readingOrder);
  slots.forEach((slot, i) => {
    if (photos[i]) slot.src = photos[i];
  });
  // photos that don't fit any slot are kept, as a small stack near the bottom
  photos.slice(slots.length).forEach((src, i) => {
    items.push({
      id: uid(),
      type: "photo",
      src,
      x: 60 + (i % 3) * 60,
      y: (format === "phone" ? 1500 : 700) + (i % 3) * 30,
      rotation: (i % 2 ? 4 : -4),
      scaleX: 1,
      scaleY: 1,
      opacity: 1,
      locked: false,
      flipX: false,
      width: 280,
      height: 280,
      frame: "polaroid",
      caption: "",
    });
  });
  s.applyLayout(format, items);
  return true;
}

/**
 * Change the board format. A template board going to/from story is offered its
 * designed layout for that shape (photos carried over), otherwise items are scaled.
 */
export async function switchFormat(format: FormatKey, t: (k: TKey) => string): Promise<void> {
  const s = useBoard.getState();
  if (format === s.format) return;
  const storyChange = format === "phone" || s.format === "phone";
  if (storyChange && s.templateId && s.items.length) {
    const ok = await confirmDialog({
      title: t(format === "phone" ? "relayoutTitleStory" : "relayoutTitle"),
      message: t("relayoutMessage"),
      confirmLabel: t("relayoutAction"),
      cancelLabel: t("justResize"),
    });
    if (ok && relayoutForFormat(format)) return;
  }
  useBoard.getState().setFormat(format);
}
