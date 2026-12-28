"use client";

import { Image as ImageIcon, LayoutGrid, Sticker, Type } from "lucide-react";
import { useState } from "react";
import { useT, type TKey } from "@/lib/i18n";
import { BoardTab } from "./sidebar/BoardTab";
import { PhotosTab } from "./sidebar/PhotosTab";
import { StickersTab } from "./sidebar/StickersTab";
import { TextTab } from "./sidebar/TextTab";

const TABS = [
  { key: "photos", label: "tabPhotos", Icon: ImageIcon },
  { key: "text", label: "tabText", Icon: Type },
  { key: "stickers", label: "tabStickers", Icon: Sticker },
  { key: "board", label: "tabBoard", Icon: LayoutGrid },
] as const;

type TabKey = (typeof TABS)[number]["key"];

export function Sidebar() {
  const t = useT();
  const [tab, setTab] = useState<TabKey>("photos");

  return (
    <aside className="flex h-[40dvh] shrink-0 flex-col border-t border-stone-200 bg-[#f3eee6] md:h-auto md:w-[320px] md:border-r md:border-t-0">
      <nav className="flex shrink-0 gap-1 border-b border-stone-200 p-1.5">
        {TABS.map(({ key, label, Icon }) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={`flex flex-1 flex-col items-center gap-0.5 rounded-lg py-1.5 text-[11px] font-medium transition ${
              tab === key ? "bg-white text-stone-900 shadow-sm" : "text-stone-500 hover:bg-white/50"
            }`}
          >
            <Icon size={18} />
            {t(label as TKey)}
          </button>
        ))}
      </nav>
      <div className="min-h-0 flex-1 overflow-y-auto p-3">
        {tab === "photos" && <PhotosTab />}
        {tab === "text" && <TextTab />}
        {tab === "stickers" && <StickersTab />}
        {tab === "board" && <BoardTab />}
      </div>
    </aside>
  );
}
