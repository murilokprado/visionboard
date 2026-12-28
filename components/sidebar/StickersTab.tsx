"use client";

import { STICKERS, stickerUrl } from "@/lib/stickers";
import { Draggable } from "./Draggable";

export function StickersTab() {
  return (
    <div className="grid grid-cols-4 gap-2 md:grid-cols-3">
      {STICKERS.map((s) => (
        <Draggable
          key={s.name}
          title={s.name}
          payload={{ kind: "sticker", name: s.name }}
          className="flex aspect-square items-center justify-center rounded-xl bg-white/70 p-2 shadow-sm"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={stickerUrl(s.name)} alt={s.name} className="max-h-full max-w-full" draggable={false} />
        </Draggable>
      ))}
    </div>
  );
}
