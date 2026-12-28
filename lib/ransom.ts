import { fontFamily, type FontKey } from "./fonts";
import type { RansomPalette } from "./types";

/** Small deterministic PRNG so cut-out letters look the same after a reload. */
export function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const RANSOM_FONTS: FontKey[] = [
  "bebas",
  "playfair",
  "abril",
  "archivo",
  "dmSerif",
  "specialElite",
  "spaceMono",
  "marker",
  "inter",
  "playfair",
  "abril",
];

type Swatch = { bg: string | null; fg: string };

const CLASSIC: Swatch[] = [
  { bg: "#f6c9d8", fg: "#2b2420" },
  { bg: "#1f1c1a", fg: "#f6efe2" },
  { bg: "#fff6d5", fg: "#b8322a" },
  { bg: "#cfe0f3", fg: "#1f3d73" },
  { bg: "#e5efc6", fg: "#3e5b1f" },
  { bg: "#ffffff", fg: "#151515" },
  { bg: "#f3cf4a", fg: "#1b1b1b" },
  { bg: "#e7d3c0", fg: "#6c3c22" },
  { bg: "#d9c8ef", fg: "#3c2a6b" },
  { bg: "#f08a6c", fg: "#ffffff" },
  { bg: null, fg: "#7b4fb0" },
  { bg: "#ffffff", fg: "#d7477c" },
  { bg: "#2f5d50", fg: "#f4e9d2" },
];

const PASTEL: Swatch[] = [
  { bg: "#f6c9d8", fg: "#6b2a45" },
  { bg: "#fdf3e4", fg: "#b0577a" },
  { bg: "#e4d7f2", fg: "#4b3478" },
  { bg: "#ffffff", fg: "#c0587e" },
  { bg: "#f9e2c8", fg: "#7a4a2a" },
  { bg: "#f2d0d6", fg: "#ffffff" },
  { bg: null, fg: "#b98a3e" },
  { bg: "#ead9c6", fg: "#3b2a22" },
];

const MONO: Swatch[] = [
  { bg: "#111111", fg: "#f5f2ea" },
  { bg: "#f5f2ea", fg: "#111111" },
  { bg: "#c8a57a", fg: "#1b1610" },
  { bg: "#d9d6cf", fg: "#1b1b1b" },
  { bg: "#ffffff", fg: "#111111" },
  { bg: "#3a3b3f", fg: "#ffffff" },
  { bg: "#e9e4d8", fg: "#7a1f1f" },
];

export const PALETTES: Record<RansomPalette, Swatch[]> = { classic: CLASSIC, pastel: PASTEL, mono: MONO };

export interface RansomLetter {
  char: string;
  family: string;
  fontStyle: string;
  size: number;
  fill: string;
  bg: string | null;
  x: number;
  y: number;
  w: number;
  h: number;
  rotation: number;
}

let measureCtx: CanvasRenderingContext2D | null = null;
function measure(text: string, font: string): number {
  if (!measureCtx) {
    measureCtx = document.createElement("canvas").getContext("2d");
  }
  if (!measureCtx) return text.length * 20;
  measureCtx.font = font;
  return measureCtx.measureText(text).width;
}

export function layoutRansom(text: string, fontSize: number, seed: number, palette: RansomPalette = "classic") {
  const swatches = PALETTES[palette] ?? CLASSIC;
  const letters: RansomLetter[] = [];
  const lines = text.split("\n");
  const rowH = fontSize * 1.5;
  let maxW = 0;
  let index = 0;

  lines.forEach((line, row) => {
    let x = 0;
    for (const ch of Array.from(line)) {
      const rnd = mulberry32(seed * 1000 + index * 7919 + ch.charCodeAt(0));
      index++;
      if (ch === " ") {
        x += fontSize * 0.4;
        continue;
      }
      const fontKey = RANSOM_FONTS[Math.floor(rnd() * RANSOM_FONTS.length)];
      const family = fontFamily(fontKey);
      const bold = fontKey === "inter" || fontKey === "spaceMono" ? rnd() > 0.4 : false;
      const italic = fontKey === "playfair" && rnd() > 0.6;
      const fontStyle = `${italic ? "italic " : ""}${bold ? "bold" : "normal"}`.trim();
      const size = fontSize * (0.82 + rnd() * 0.36);
      const upper = rnd() > 0.45;
      const char = upper ? ch.toLocaleUpperCase() : ch.toLocaleLowerCase();
      const sw = swatches[Math.floor(rnd() * swatches.length)];
      const pad = size * 0.12;
      const textW = measure(char, `${italic ? "italic " : ""}${bold ? "700" : "400"} ${size}px ${family}`);
      const w = Math.max(textW + pad * 2, size * 0.45);
      const h = size * 1.12;
      const yOff = (rnd() - 0.5) * fontSize * 0.16 + (fontSize * 1.12 - h) / 2;
      letters.push({
        char,
        family,
        fontStyle,
        size,
        fill: sw.fg,
        bg: sw.bg,
        x,
        y: row * rowH + yOff + fontSize * 0.1,
        w,
        h,
        rotation: (rnd() - 0.5) * 14,
      });
      x += w + fontSize * 0.05;
    }
    maxW = Math.max(maxW, x);
  });

  return { letters, width: Math.max(maxW, fontSize), height: lines.length * rowH };
}
