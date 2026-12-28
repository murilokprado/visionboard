"use client";

import { useEffect, useRef, useState } from "react";
import { useT } from "@/lib/i18n";
import { MAX_TEXT } from "@/lib/sanitize";
import { stageHolder } from "@/lib/stage";
import { useBoard } from "@/lib/store";
import type { RansomItem, TextItem } from "@/lib/types";

function Editor({ item }: { item: TextItem | RansomItem }) {
  const t = useT();
  const [draft, setDraft] = useState(item.text);
  const ref = useRef<HTMLTextAreaElement>(null);
  const [pos] = useState(() => {
    const node = stageHolder.current?.findOne("#" + item.id);
    const stage = stageHolder.current;
    const r = node?.getClientRect() ?? { x: 20, y: 20, width: 200, height: 40 };
    const sw = stage?.width() ?? 800;
    const sh = stage?.height() ?? 600;
    const width = Math.min(Math.max(240, r.width), sw - 16);
    return {
      left: Math.min(Math.max(8, r.x), sw - width - 8),
      top: Math.min(Math.max(8, r.y), Math.max(8, sh - 150)),
      width,
    };
  });

  useEffect(() => {
    ref.current?.focus();
    ref.current?.select();
  }, []);

  const commit = () => {
    const s = useBoard.getState();
    if (draft !== item.text) s.updateItem(item.id, { text: draft });
    s.setEditing(null);
  };

  return (
    <div
      className="absolute z-20 rounded-xl border border-stone-200 bg-white/95 p-2 shadow-xl backdrop-blur"
      style={{ left: pos.left, top: pos.top, width: pos.width }}
    >
      <textarea
        ref={ref}
        value={draft}
        maxLength={MAX_TEXT}
        rows={Math.min(6, Math.max(2, draft.split("\n").length))}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Escape") useBoard.getState().setEditing(null);
          if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) commit();
        }}
        className="w-full resize-none rounded-lg bg-stone-50 p-2 text-base text-stone-800 outline-none focus:ring-2 focus:ring-pink-300"
      />
      <div className="mt-1 flex justify-end">
        <button
          onClick={commit}
          className="rounded-lg bg-stone-900 px-3 py-1 text-sm font-medium text-white hover:bg-stone-700"
        >
          {t("done")}
        </button>
      </div>
    </div>
  );
}

export function TextEditor() {
  const item = useBoard((s) => s.items.find((i) => i.id === s.editingId));
  if (!item || (item.type !== "text" && item.type !== "ransom")) return null;
  return <Editor key={item.id} item={item} />;
}
