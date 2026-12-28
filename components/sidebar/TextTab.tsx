"use client";

import { useMemo, useState } from "react";
import { presetForAffirmation, TEXT_PRESETS } from "@/lib/factory";
import { fontFamily } from "@/lib/fonts";
import { AFFIRMATIONS, DICTS, useLang, useT } from "@/lib/i18n";
import { addPayload } from "@/lib/actions";
import { layoutRansom } from "@/lib/ransom";
import { Draggable } from "./Draggable";

function RansomPreview({ text }: { text: string }) {
  const letters = useMemo(() => layoutRansom(text, 18, 7).letters, [text]);
  return (
    <span className="flex max-w-full flex-wrap items-center justify-center gap-[1px]">
      {letters.map((l, i) => (
        <span
          key={i}
          style={{
            fontFamily: l.family,
            fontWeight: l.fontStyle.includes("bold") ? 700 : 400,
            fontStyle: l.fontStyle.includes("italic") ? "italic" : "normal",
            background: l.bg ?? "transparent",
            color: l.fill,
            transform: `rotate(${l.rotation}deg)`,
            fontSize: l.size,
          }}
          className="inline-block px-[3px] leading-tight shadow-[1px_1px_2px_rgba(0,0,0,0.15)]"
        >
          {l.char}
        </span>
      ))}
    </span>
  );
}

export function TextTab() {
  const t = useT();
  const lang = useLang((s) => s.lang);
  const [word, setWord] = useState("");

  return (
    <div className="space-y-5">
      <section>
        <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-stone-500">{t("ransomTitle")}</h3>
        <div className="grid grid-cols-2 gap-2">
          {["vision board", "2027", lang === "pt" ? "sonhos" : "dreams", lang === "pt" ? "viagens" : "travels"].map((w) => (
            <Draggable
              key={w}
              payload={{ kind: "ransom", text: w }}
              className="flex min-h-14 items-center justify-center rounded-xl bg-white/70 p-2 shadow-sm"
            >
              <RansomPreview text={w} />
            </Draggable>
          ))}
        </div>
        <form
          className="mt-2 flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (!word.trim()) return;
            addPayload({ kind: "ransom", text: word.trim() });
            setWord("");
          }}
        >
          <input
            value={word}
            maxLength={60}
            onChange={(e) => setWord(e.target.value)}
            placeholder={t("ransomPlaceholder")}
            className="min-w-0 flex-1 rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-pink-300"
          />
          <button className="rounded-lg bg-stone-900 px-3 text-sm font-medium text-white hover:bg-stone-700">
            {t("addRansom")}
          </button>
        </form>
      </section>

      <section>
        <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-stone-500">{t("textStyles")}</h3>
        <div className="grid grid-cols-2 gap-2">
          {Object.entries(TEXT_PRESETS).map(([key, p]) => (
            <Draggable
              key={key}
              payload={{ kind: "text", preset: key }}
              className="flex min-h-14 items-center justify-center overflow-hidden rounded-xl bg-white/70 px-2 py-2 text-center shadow-sm"
            >
              <span
                style={{
                  fontFamily: fontFamily(p.font),
                  color: p.fill,
                  background: p.background ?? "transparent",
                  fontSize: Math.min(24, p.fontSize * 0.34),
                  letterSpacing: p.letterSpacing,
                }}
                className="max-w-full break-words px-1 leading-tight"
              >
                {DICTS[lang][p.textKey]}
              </span>
            </Draggable>
          ))}
        </div>
      </section>

      <section>
        <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-stone-500">{t("affirmations")}</h3>
        <div className="flex flex-wrap gap-1.5">
          {AFFIRMATIONS[lang].map((a) => (
            <Draggable
              key={a}
              payload={{ kind: "text", preset: presetForAffirmation(a), text: a }}
              className="rounded-full border border-stone-200 bg-white px-3 py-1.5 text-left text-xs text-stone-700"
            >
              {a.replace(/\n/g, " · ")}
            </Draggable>
          ))}
        </div>
      </section>
    </div>
  );
}
