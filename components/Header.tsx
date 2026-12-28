"use client";

import { Download, Eraser, LayoutTemplate, Redo2, Send, Undo2 } from "lucide-react";
import { useState } from "react";
import { fontFamily } from "@/lib/fonts";
import { confirmDialog } from "@/lib/confirm";
import { useLang, useT } from "@/lib/i18n";
import { shareToStories } from "@/lib/share";
import { exportBoardPNG } from "@/lib/stage";
import { useBoard } from "@/lib/store";

export function Header() {
  const t = useT();
  const lang = useLang((s) => s.lang);
  const setLang = useLang((s) => s.setLang);
  const canUndo = useBoard((s) => s.past.length > 0);
  const canRedo = useBoard((s) => s.future.length > 0);
  const hasItems = useBoard((s) => s.items.length > 0);
  const { undo, redo, replaceItems } = useBoard.getState();
  const [exporting, setExporting] = useState(false);
  const [sharing, setSharing] = useState(false);

  const btn =
    "flex h-9 items-center gap-1.5 rounded-lg px-2.5 text-sm font-medium text-stone-700 hover:bg-stone-200/60 disabled:opacity-35 disabled:hover:bg-transparent";

  return (
    <header className="flex h-14 shrink-0 items-center gap-2 border-b border-stone-200 bg-[#faf7f2] px-3 md:px-4">
      <div className="mr-auto flex min-w-0 items-baseline gap-2 overflow-hidden">
        <h1 className="whitespace-nowrap text-lg leading-none text-stone-900 md:text-2xl" style={{ fontFamily: fontFamily("abril") }}>
          vision <span className="text-pink-500">board</span>{" "}
          <span className="rounded bg-stone-900 px-1.5 text-white" style={{ fontFamily: fontFamily("bebas") }}>
            2027
          </span>
        </h1>
        <span className="hidden text-sm text-stone-500 lg:inline" style={{ fontFamily: fontFamily("caveat"), fontSize: 20 }}>
          {t("tagline")}
        </span>
      </div>

      <button className={`${btn} hidden sm:flex`} onClick={() => useBoard.getState().setGalleryOpen(true)} title={t("template")}>
        <LayoutTemplate size={17} />
        <span className="hidden xl:inline">{t("template")}</span>
      </button>
      <button className={btn} onClick={undo} disabled={!canUndo} title={`${t("undo")} (⌘Z)`} aria-label={t("undo")}>
        <Undo2 size={17} />
      </button>
      <button className={`${btn} hidden sm:flex`} onClick={redo} disabled={!canRedo} title={`${t("redo")} (⌘⇧Z)`} aria-label={t("redo")}>
        <Redo2 size={17} />
      </button>
      <button
        className={`${btn} hidden sm:flex`}
        disabled={!hasItems}
        onClick={async () => {
          const ok = await confirmDialog({
            title: t("clearTitle"),
            message: t("clearMessage"),
            confirmLabel: t("clearAction"),
            cancelLabel: t("cancel"),
            tone: "danger",
          });
          if (ok) replaceItems([]);
        }}
        title={t("clear")}
      >
        <Eraser size={17} />
        <span className="hidden lg:inline">{t("clear")}</span>
      </button>

      <div className="flex rounded-lg bg-stone-200/70 p-0.5 text-xs font-semibold">
        {(["pt", "en"] as const).map((l) => (
          <button
            key={l}
            onClick={() => setLang(l)}
            className={`rounded-md px-2 py-1 uppercase ${lang === l ? "bg-white text-stone-900 shadow-sm" : "text-stone-500"}`}
          >
            {l}
          </button>
        ))}
      </div>

      <button
        disabled={sharing || exporting}
        onClick={async () => {
          setSharing(true);
          try {
            await shareToStories(t);
          } finally {
            setSharing(false);
          }
        }}
        title={t("shareStoriesTitle")}
        aria-label={t("shareStoriesTitle")}
        className="flex h-9 items-center gap-1.5 rounded-lg bg-gradient-to-tr from-amber-400 via-pink-500 to-fuchsia-600 px-3 text-sm font-semibold text-white shadow-sm hover:brightness-110 disabled:opacity-60"
      >
        <Send size={17} />
        <span className="hidden sm:inline">{t("shareStories")}</span>
      </button>

      <button
        disabled={exporting}
        onClick={async () => {
          setExporting(true);
          try {
            await exportBoardPNG();
          } finally {
            setExporting(false);
          }
        }}
        className="flex h-9 items-center gap-1.5 rounded-lg bg-stone-900 px-3 text-sm font-semibold text-white shadow-sm hover:bg-stone-700 disabled:opacity-60"
      >
        <Download size={17} />
        <span className="hidden sm:inline">{exporting ? t("exporting") : t("export")}</span>
      </button>
    </header>
  );
}
