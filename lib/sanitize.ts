/**
 * Validation for data that comes from outside our own code:
 * - drag-and-drop payloads (any website can start a drag with our MIME type)
 * - the board saved in IndexedDB (it can be edited by hand or corrupted)
 * Anything unexpected is dropped or clamped, never trusted.
 */
import { TEXT_PRESETS } from "./factory";
import { FONT_KEYS, type FontKey } from "./fonts";
import { STICKERS } from "./stickers";
import type { DragPayload, FrameStyle, Item, RansomPalette, TextItem, Upload } from "./types";

export const MAX_TEXT = 300;
export const MAX_CAPTION = 60;
const MAX_ITEMS = 500;
const MAX_UPLOADS = 200;

const STICKER_NAMES = new Set(STICKERS.map((s) => s.name));
const FONT_SET = new Set<string>(FONT_KEYS);
const FRAMES = new Set<FrameStyle>(["plain", "polaroid", "gold", "tape", "rounded", "shadow", "torn"]);
const PALETTES = new Set<RansomPalette>(["classic", "pastel", "mono"]);
const FONT_STYLES = new Set<TextItem["fontStyle"]>(["normal", "bold", "italic", "bold italic"]);
const ALIGNS = new Set<TextItem["align"]>(["left", "center", "right"]);
const COLOR = /^#[0-9a-f]{3,8}$/i;
/** Only images that live inside the browser; never remote URLs (no tracking pixels, no leaks). */
const DATA_IMAGE_PREFIX = /^data:image\/(png|jpeg|webp|gif|avif);base64,/;
const BASE64 = /^[A-Za-z0-9+/=]+$/;

type Rec = Record<string, unknown>;
const isRec = (v: unknown): v is Rec => typeof v === "object" && v !== null && !Array.isArray(v);
const str = (v: unknown, max: number): string | null => (typeof v === "string" ? v.slice(0, max) : null);
const num = (v: unknown, min: number, max: number, fallback: number): number =>
  typeof v === "number" && Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : fallback;
const bool = (v: unknown) => v === true;
const color = (v: unknown, fallback: string) => (typeof v === "string" && COLOR.test(v) ? v : fallback);
const safeId = (v: unknown) => (typeof v === "string" && /^[A-Za-z0-9_-]{1,64}$/.test(v) ? v : null);

/** Own-key check: `"__proto__" in obj` is true for every object, so never use `in` on untrusted keys. */
export function isOwnKey<T extends object>(obj: T, key: unknown): key is keyof T {
  return typeof key === "string" && Object.hasOwn(obj, key);
}

export function isSafeImageSrc(v: unknown): v is string {
  if (typeof v !== "string" || v.length > 12_000_000) return false;
  const m = DATA_IMAGE_PREFIX.exec(v);
  return !!m && BASE64.test(v.slice(m[0].length));
}

// ---------- drag and drop ----------

export function parseDragPayload(raw: string): DragPayload | null {
  if (!raw || raw.length > 4000) return null;
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!isRec(data)) return null;
  switch (data.kind) {
    case "upload": {
      const id = safeId(data.uploadId);
      return id ? { kind: "upload", uploadId: id } : null;
    }
    case "placeholder":
      return { kind: "placeholder" };
    case "pexels":
      return Number.isSafeInteger(data.id) && (data.id as number) > 0 ? { kind: "pexels", id: data.id as number } : null;
    case "text": {
      if (typeof data.preset !== "string" || !Object.hasOwn(TEXT_PRESETS, data.preset)) return null;
      const text = data.text === undefined ? undefined : str(data.text, MAX_TEXT);
      if (text === null) return null;
      return { kind: "text", preset: data.preset, ...(text !== undefined ? { text } : {}) };
    }
    case "ransom": {
      const text = str(data.text, MAX_TEXT);
      return text ? { kind: "ransom", text } : null;
    }
    case "sticker":
      return typeof data.name === "string" && STICKER_NAMES.has(data.name) ? { kind: "sticker", name: data.name } : null;
    default:
      return null;
  }
}

// ---------- persisted board ----------

function sanitizeItem(v: unknown): Item | null {
  if (!isRec(v)) return null;
  const id = safeId(v.id);
  if (!id) return null;
  const base = {
    id,
    x: num(v.x, -20000, 20000, 0),
    y: num(v.y, -20000, 20000, 0),
    rotation: num(v.rotation, -3600, 3600, 0),
    scaleX: num(v.scaleX, 0.02, 50, 1),
    scaleY: num(v.scaleY, 0.02, 50, 1),
    opacity: num(v.opacity, 0.05, 1, 1),
    locked: bool(v.locked),
    flipX: bool(v.flipX),
  };
  switch (v.type) {
    case "photo":
      return {
        ...base,
        type: "photo",
        src: isSafeImageSrc(v.src) ? v.src : null,
        width: num(v.width, 10, 5000, 300),
        height: num(v.height, 10, 5000, 300),
        frame: FRAMES.has(v.frame as FrameStyle) ? (v.frame as FrameStyle) : "plain",
        caption: str(v.caption, MAX_CAPTION) ?? "",
      };
    case "text":
      return {
        ...base,
        type: "text",
        text: str(v.text, MAX_TEXT) ?? "",
        font: FONT_SET.has(v.font as string) ? (v.font as FontKey) : "inter",
        fontSize: num(v.fontSize, 6, 600, 40),
        fontStyle: FONT_STYLES.has(v.fontStyle as TextItem["fontStyle"]) ? (v.fontStyle as TextItem["fontStyle"]) : "normal",
        fill: color(v.fill, "#1d1b19"),
        background: v.background === null ? null : COLOR.test(String(v.background)) ? String(v.background) : null,
        align: ALIGNS.has(v.align as TextItem["align"]) ? (v.align as TextItem["align"]) : "left",
        letterSpacing: num(v.letterSpacing, -10, 60, 0),
        lineHeight: num(v.lineHeight, 0.5, 3, 1.05),
        width: num(v.width, 20, 5000, 400),
      };
    case "ransom":
      return {
        ...base,
        type: "ransom",
        text: str(v.text, MAX_TEXT) ?? "",
        fontSize: num(v.fontSize, 8, 400, 72),
        seed: Math.floor(num(v.seed, 0, 1e9, 1)),
        ...(PALETTES.has(v.palette as RansomPalette) ? { palette: v.palette as RansomPalette } : {}),
      };
    case "sticker":
      if (typeof v.sticker !== "string" || !STICKER_NAMES.has(v.sticker)) return null;
      return {
        ...base,
        type: "sticker",
        sticker: v.sticker,
        width: num(v.width, 10, 2000, 120),
        height: num(v.height, 10, 2000, 120),
      };
    default:
      return null;
  }
}

export function sanitizeItems(v: unknown): Item[] {
  if (!Array.isArray(v)) return [];
  const seen = new Set<string>();
  const out: Item[] = [];
  for (const raw of v.slice(0, MAX_ITEMS)) {
    const it = sanitizeItem(raw);
    if (it && !seen.has(it.id)) {
      seen.add(it.id);
      out.push(it);
    }
  }
  return out;
}

export function sanitizeUploads(v: unknown): Upload[] {
  if (!Array.isArray(v)) return [];
  const out: Upload[] = [];
  for (const raw of v.slice(0, MAX_UPLOADS)) {
    if (!isRec(raw)) continue;
    const id = safeId(raw.id);
    if (!id || !isSafeImageSrc(raw.src)) continue;
    out.push({ id, src: raw.src, w: num(raw.w, 1, 10000, 1000), h: num(raw.h, 1, 10000, 1000) });
  }
  return out;
}

