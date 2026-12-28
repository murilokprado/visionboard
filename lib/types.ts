import type { FontKey } from "./fonts";

export type FrameStyle = "plain" | "polaroid" | "gold" | "tape" | "rounded" | "shadow" | "torn";

interface BaseItem {
  id: string;
  x: number;
  y: number;
  rotation: number;
  scaleX: number;
  scaleY: number;
  opacity: number;
  locked: boolean;
  flipX: boolean;
}

export interface PhotoItem extends BaseItem {
  type: "photo";
  /** null = empty placeholder slot */
  src: string | null;
  width: number;
  height: number;
  frame: FrameStyle;
  caption: string;
}

export interface TextItem extends BaseItem {
  type: "text";
  text: string;
  font: FontKey;
  fontSize: number;
  fontStyle: "normal" | "bold" | "italic" | "bold italic";
  fill: string;
  background: string | null;
  align: "left" | "center" | "right";
  letterSpacing: number;
  lineHeight: number;
  width: number;
}

export interface RansomItem extends BaseItem {
  type: "ransom";
  text: string;
  fontSize: number;
  seed: number;
  /** colour set for the cut-out letters; missing = "classic" (boards saved before palettes existed) */
  palette?: RansomPalette;
}

export type RansomPalette = "classic" | "pastel" | "mono";

export interface StickerItem extends BaseItem {
  type: "sticker";
  sticker: string;
  width: number;
  height: number;
}

export type Item = PhotoItem | TextItem | RansomItem | StickerItem;
export type ItemPatch = Partial<Omit<PhotoItem, "type" | "id">> &
  Partial<Omit<TextItem, "type" | "id">> &
  Partial<Omit<RansomItem, "type" | "id">> &
  Partial<Omit<StickerItem, "type" | "id">>;

export interface Upload {
  id: string;
  src: string;
  w: number;
  h: number;
}

export type DragPayload =
  | { kind: "upload"; uploadId: string }
  | { kind: "placeholder" }
  | { kind: "text"; preset: string; text?: string }
  | { kind: "ransom"; text: string }
  | { kind: "sticker"; name: string }
  | { kind: "pexels"; id: number };

export const DRAG_MIME = "application/x-visionboard";

export function uid(): string {
  return "i" + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}
