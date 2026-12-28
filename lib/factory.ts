import type { Lang } from "./i18n";
import { DICTS } from "./i18n";
import { STICKERS } from "./stickers";
import { uid, type DragPayload, type Item, type TextItem, type Upload } from "./types";

const base = (x: number, y: number) => ({
  id: uid(),
  x,
  y,
  rotation: 0,
  scaleX: 1,
  scaleY: 1,
  opacity: 1,
  locked: false,
  flipX: false,
});

type PresetDef = Omit<TextItem, keyof ReturnType<typeof base> | "type" | "text"> & {
  textKey: keyof (typeof DICTS)["en"];
};

export const TEXT_PRESETS: Record<string, PresetDef> = {
  affirmation: {
    textKey: "preset_affirmation",
    font: "archivo",
    fontSize: 52,
    fontStyle: "normal",
    fill: "#8ea7c7",
    background: null,
    align: "left",
    letterSpacing: 0,
    lineHeight: 1.0,
    width: 420,
  },
  serif: {
    textKey: "preset_serif",
    font: "playfair",
    fontSize: 56,
    fontStyle: "normal",
    fill: "#1d1b19",
    background: null,
    align: "center",
    letterSpacing: 1,
    lineHeight: 1.05,
    width: 420,
  },
  script: {
    textKey: "preset_script",
    font: "caveat",
    fontSize: 54,
    fontStyle: "normal",
    fill: "#2f5fb3",
    background: null,
    align: "left",
    letterSpacing: 0,
    lineHeight: 1.0,
    width: 420,
  },
  typewriter: {
    textKey: "preset_typewriter",
    font: "specialElite",
    fontSize: 30,
    fontStyle: "normal",
    fill: "#1d1b19",
    background: "#ffffff",
    align: "left",
    letterSpacing: 1,
    lineHeight: 1.2,
    width: 380,
  },
  marker: {
    textKey: "preset_marker",
    font: "marker",
    fontSize: 54,
    fontStyle: "normal",
    fill: "#e0517f",
    background: null,
    align: "center",
    letterSpacing: 0,
    lineHeight: 1.05,
    width: 380,
  },
  headline: {
    textKey: "preset_big",
    font: "bebas",
    fontSize: 140,
    fontStyle: "normal",
    fill: "#1d1b19",
    background: null,
    align: "center",
    letterSpacing: 4,
    lineHeight: 0.95,
    width: 400,
  },
};

export function makeText(
  preset: string,
  x: number,
  y: number,
  lang: Lang,
  text?: string,
  overrides: Partial<TextItem> = {},
): TextItem {
  const def = Object.hasOwn(TEXT_PRESETS, preset) ? TEXT_PRESETS[preset] : TEXT_PRESETS.serif;
  const { textKey, ...style } = def;
  return {
    ...base(x, y),
    type: "text",
    text: text ?? DICTS[lang][textKey],
    ...style,
    ...overrides,
  };
}

/** Pick a nice style for an affirmation chip based on its shape. */
export function presetForAffirmation(text: string): string {
  if (text.includes("\n")) return "typewriter";
  if (text === text.toUpperCase() && text.length > 10) return "serif";
  if (text === text.toUpperCase()) return "headline";
  if (text.length < 16) return "marker";
  return "script";
}

export function itemFromPayload(
  p: DragPayload,
  x: number,
  y: number,
  lang: Lang,
  uploads: Upload[],
): Item | null {
  switch (p.kind) {
    case "upload": {
      const up = uploads.find((u) => u.id === p.uploadId);
      if (!up) return null;
      const maxSide = 380;
      const k = maxSide / Math.max(up.w, up.h);
      const w = Math.round(up.w * k);
      const h = Math.round(up.h * k);
      return {
        ...base(x - w / 2, y - h / 2),
        type: "photo",
        src: up.src,
        width: w,
        height: h,
        frame: "plain",
        caption: "",
      };
    }
    case "placeholder":
      return {
        ...base(x - 150, y - 150),
        type: "photo",
        src: null,
        width: 300,
        height: 300,
        frame: "plain",
        caption: "",
      };
    case "text": {
      const t = makeText(p.preset, x, y, lang, p.text);
      return { ...t, x: x - t.width / 2, y: y - t.fontSize / 2 };
    }
    case "ransom":
      return {
        ...base(x - p.text.length * 30, y - 45),
        type: "ransom",
        text: p.text,
        fontSize: 72,
        seed: Math.floor(Math.random() * 100000),
      };
    case "sticker": {
      const def = STICKERS.find((s) => s.name === p.name);
      if (!def) return null;
      const w = def.w;
      const h = def.h;
      return { ...base(x - w / 2, y - h / 2), type: "sticker", sticker: def.name, width: w, height: h };
    }
    case "pexels":
      return null; // imported asynchronously first, see importPexelsPhoto in lib/actions.ts
  }
}
