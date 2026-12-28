"use client";

import { Check, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Layer, Stage } from "react-konva";
import { fontFamily } from "@/lib/fonts";
import { BACKGROUNDS } from "@/lib/formats";
import { confirmDialog } from "@/lib/confirm";
import { useLang, useT, type Lang, type TKey } from "@/lib/i18n";
import { useBoard } from "@/lib/store";
import { fitToFormat, TEMPLATES, type TemplateDef } from "@/lib/templates";
import { BoardBackground, BoardThemeContext } from "./BoardBackground";
import { ItemNode } from "./items/ItemNode";

const PREVIEW_W = 320;
const PREVIEW_SCALE = PREVIEW_W / 1600;

export async function applyTemplateById(def: TemplateDef, t: (k: TKey) => string): Promise<boolean> {
  if (useBoard.getState().items.length) {
    const ok = await confirmDialog({
      title: t("templateTitle"),
      message: t("templateMessage"),
      confirmLabel: t("templateAction"),
      cancelLabel: t("cancel"),
    });
    if (!ok) return false;
  }
  const s = useBoard.getState();
  s.applyTemplate(fitToFormat(def.build(useLang.getState().lang), s.format), def.background);
  return true;
}

export function TemplatePreview({ def, lang, width = PREVIEW_W }: { def: TemplateDef; lang: Lang; width?: number }) {
  const fontsVersion = useBoard((s) => s.fontsVersion);
  // rebuild once fonts load: word strips are sized by measuring their text
  const items = useMemo(() => {
    void fontsVersion;
    return def.build(lang);
  }, [def, lang, fontsVersion]);
  const scale = (width / PREVIEW_W) * PREVIEW_SCALE;
  return (
    <Stage width={1600 * scale} height={1100 * scale} scaleX={scale} scaleY={scale} listening={false}>
      <Layer listening={false}>
        <BoardBackground bgKey={def.background} w={1600} h={1100} />
      </Layer>
      <Layer key={fontsVersion} listening={false}>
        <BoardThemeContext.Provider value={{ dark: BACKGROUNDS[def.background].dark }}>
          {items.map((it) => (
            <ItemNode key={it.id} item={it} />
          ))}
        </BoardThemeContext.Provider>
      </Layer>
    </Stage>
  );
}

/** Preview that fills the width of its container. */
export function FluidPreview({ def, lang }: { def: TemplateDef; lang: Lang }) {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setWidth(Math.floor(entry.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return (
    <div ref={ref} className={`pointer-events-none block w-full ${width ? "" : "min-h-40"}`} style={width ? { height: (width * 11) / 16 } : undefined}>
      {width > 0 && <TemplatePreview def={def} lang={lang} width={width} />}
    </div>
  );
}

export function TemplateGallery() {
  const t = useT();
  const lang = useLang((s) => s.lang);
  const open = useBoard((s) => s.galleryOpen);
  const setOpen = useBoard((s) => s.setGalleryOpen);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, setOpen]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-stone-900/50 backdrop-blur-sm sm:items-center sm:p-6"
      onMouseDown={(e) => e.target === e.currentTarget && setOpen(false)}
      role="dialog"
      aria-modal="true"
      aria-labelledby="gallery-title"
    >
      <div className="flex max-h-[92dvh] w-full max-w-6xl flex-col overflow-hidden rounded-t-3xl bg-[#faf7f2] shadow-2xl sm:rounded-3xl">
        <div className="flex items-start gap-4 border-b border-stone-200 px-5 py-4 sm:px-7 sm:py-5">
          <div className="flex-1">
            <h2 id="gallery-title" className="text-2xl text-stone-900 sm:text-3xl" style={{ fontFamily: fontFamily("abril") }}>
              {t("chooseTemplate")}
            </h2>
            <p className="mt-1 text-sm text-stone-500">{t("chooseTemplateSub")}</p>
          </div>
          <button
            onClick={() => setOpen(false)}
            aria-label={t("close")}
            className="rounded-full p-2 text-stone-500 hover:bg-stone-200/70 hover:text-stone-900"
          >
            <X size={20} />
          </button>
        </div>

        <div className="grid min-h-0 flex-1 auto-rows-max grid-cols-1 gap-5 overflow-y-auto p-5 sm:grid-cols-2 sm:p-7 md:grid-cols-3">
          {TEMPLATES.map((def, i) => (
            <div
              key={def.id}
              role="button"
              tabIndex={0}
              onClick={async () => (await applyTemplateById(def, t)) && setOpen(false)}
              onKeyDown={async (e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  if (await applyTemplateById(def, t)) setOpen(false);
                }
              }}
              aria-label={`${t("useTemplate")} ${i + 1}`}
              className="group flex w-full cursor-pointer flex-col outline-none focus-visible:ring-2 focus-visible:ring-pink-400 overflow-hidden rounded-2xl bg-white text-left shadow-sm ring-1 ring-stone-200 transition hover:-translate-y-1 hover:shadow-xl hover:ring-2 hover:ring-pink-300"
            >
              <div className="w-full shrink-0 overflow-hidden bg-stone-100">
                <FluidPreview def={def} lang={lang} />
              </div>
              <div className="flex justify-center p-3">
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-stone-900 px-3 py-2 text-sm font-semibold text-white group-hover:bg-stone-700">
                  <Check size={16} />
                  {t("useTemplate")}
                </span>
              </div>
            </div>
          ))}
        </div>

        <div className="border-t border-stone-200 px-5 py-3 text-center sm:px-7">
          <button onClick={() => setOpen(false)} className="text-sm font-medium text-stone-500 underline-offset-4 hover:text-stone-900 hover:underline">
            {t("startBlank")}
          </button>
        </div>
      </div>
    </div>
  );
}
