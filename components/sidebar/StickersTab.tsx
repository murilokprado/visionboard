"use client";

import { useMemo, useState } from "react";
import { useT, type TKey } from "@/lib/i18n";
import { STICKER_CATEGORIES, STICKERS, stickerUrl, type StickerCategory } from "@/lib/stickers";
import { Draggable } from "./Draggable";

type Filter = "all" | "trends" | StickerCategory;
const FILTERS: Filter[] = ["all", "trends", "wellness", "coquette", "travel", "work", "classic"];
const order = (c: StickerCategory) => STICKER_CATEGORIES.indexOf(c);

export function StickersTab() {
  const t = useT();
  const [filter, setFilter] = useState<Filter>("all");

  const list = useMemo(() => {
    const sorted = [...STICKERS].sort((a, b) => order(a.category) - order(b.category));
    if (filter === "all") return sorted;
    if (filter === "trends") return sorted.filter((s) => s.category !== "classic");
    return sorted.filter((s) => s.category === filter);
  }, [filter]);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-1.5" role="group" aria-label={t("stickers")}>
        {FILTERS.map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            aria-pressed={filter === f}
            className={`rounded-full px-2.5 py-1 text-xs font-semibold transition ${
              filter === f ? "bg-stone-900 text-white" : "bg-white/70 text-stone-600 ring-1 ring-stone-200 hover:bg-white"
            }`}
          >
            {f === "trends" ? "✨ " : ""}
            {t(`st_${f}` as TKey)}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-4 gap-2 md:grid-cols-3">
        {list.map((s) => (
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
    </div>
  );
}
