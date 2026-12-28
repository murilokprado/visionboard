"use client";

import { LayoutTemplate } from "lucide-react";
import { BACKGROUNDS, FORMATS, type BackgroundKey, type FormatKey } from "@/lib/formats";
import { useLang, useT, type TKey } from "@/lib/i18n";
import { useBoard } from "@/lib/store";
import { relayoutForFormat } from "@/lib/actions";
import { confirmDialog } from "@/lib/confirm";
import { TEMPLATES } from "@/lib/templates";
import { applyTemplateById, FluidPreview } from "../TemplateGallery";

export function BoardTab() {
  const t = useT();
  const background = useBoard((s) => s.background);
  const setBackground = useBoard((s) => s.setBackground);
  const format = useBoard((s) => s.format);
  const setFormat = useBoard((s) => s.setFormat);
  const showGrid = useBoard((s) => s.showGrid);
  const toggleGrid = useBoard((s) => s.toggleGrid);
  const lang = useLang((s) => s.lang);
  const setGalleryOpen = useBoard((s) => s.setGalleryOpen);

  const changeFormat = async (k: FormatKey) => {
    const s = useBoard.getState();
    if (k === s.format) return;
    // a template board going to/from story: offer the designed layout for that shape
    const storyChange = k === "phone" || s.format === "phone";
    if (storyChange && s.templateId && s.items.length) {
      const ok = await confirmDialog({
        title: t(k === "phone" ? "relayoutTitleStory" : "relayoutTitle"),
        message: t("relayoutMessage"),
        confirmLabel: t("relayoutAction"),
        cancelLabel: t("justResize"),
      });
      if (ok && relayoutForFormat(k)) return;
    }
    setFormat(k);
  };

  return (
    <div className="space-y-5">
      <section>
        <div className="mb-2 flex items-center justify-between">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-stone-500">{t("templates")}</h3>
          <button
            onClick={() => setGalleryOpen(true)}
            className="flex items-center gap-1 text-xs font-medium text-pink-600 hover:text-pink-700"
          >
            <LayoutTemplate size={14} />
            {t("seeAll")}
          </button>
        </div>
        <div className={`grid gap-2 ${format === "phone" ? "grid-cols-3" : "grid-cols-2"}`}>
          {TEMPLATES.map((def, i) => (
            <div
              key={def.id}
              role="button"
              tabIndex={0}
              aria-label={`${t("useTemplate")} ${i + 1}`}
              title={t("useTemplate")}
              onClick={() => void applyTemplateById(def, t)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  void applyTemplateById(def, t);
                }
              }}
              className="block w-full cursor-pointer overflow-hidden rounded-lg shadow-sm ring-1 ring-black/10 outline-none transition hover:-translate-y-0.5 hover:shadow-md hover:ring-2 hover:ring-pink-400 focus-visible:ring-2 focus-visible:ring-pink-400"
            >
              <FluidPreview def={def} lang={lang} />
            </div>
          ))}
        </div>
      </section>

      <section>
        <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-stone-500">{t("background")}</h3>
        <div className="grid grid-cols-5 gap-1.5">
          {(Object.keys(BACKGROUNDS) as BackgroundKey[]).map((k) => (
            <button
              key={k}
              onClick={() => setBackground(k)}
              className={`flex flex-col items-center gap-1 rounded-xl p-1.5 text-[11px] text-stone-600 ${
                background === k ? "bg-white shadow ring-2 ring-pink-400" : "hover:bg-white/60"
              }`}
            >
              <span
                className="h-10 w-full rounded-lg border border-black/10"
                style={{
                  background:
                    k === "cork"
                      ? `radial-gradient(circle at 30% 30%, #8a5a2e 1px, transparent 1.5px) 0 0/6px 6px, ${BACKGROUNDS[k].color}`
                      : BACKGROUNDS[k].color,
                }}
              />
              {t(`bg_${k}` as TKey)}
            </button>
          ))}
        </div>
      </section>

      <section>
        <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-stone-500">{t("format")}</h3>
        <div className="grid grid-cols-2 gap-2">
          {(Object.keys(FORMATS) as FormatKey[]).map((k) => {
            const f = FORMATS[k];
            const ratio = f.w / f.h;
            return (
              <button
                key={k}
                onClick={() => void changeFormat(k)}
                className={`flex items-center gap-2 rounded-xl p-2 text-left text-xs text-stone-700 ${
                  format === k ? "bg-white shadow ring-2 ring-pink-400" : "bg-white/50 hover:bg-white"
                }`}
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center">
                  <span
                    className="block rounded-[3px] border-2 border-stone-400 bg-stone-100"
                    style={ratio >= 1 ? { width: 32, height: 32 / ratio } : { height: 32, width: 32 * ratio }}
                  />
                </span>
                <span>
                  {t(`fmt_${k}` as TKey)}
                  <span className="block text-[10px] text-stone-400">
                    {f.w * f.exportScale}×{f.h * f.exportScale}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <label className="flex cursor-pointer items-center gap-2 text-sm text-stone-700">
        <input type="checkbox" checked={showGrid} onChange={toggleGrid} className="h-4 w-4 accent-pink-500" />
        {t("grid")}
      </label>
    </div>
  );
}
