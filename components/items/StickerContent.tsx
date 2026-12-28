"use client";

import { Image as KImage, Rect } from "react-konva";
import { stickerUrl } from "@/lib/stickers";
import type { StickerItem } from "@/lib/types";
import { useImage } from "./useImage";

export function StickerContent({ item }: { item: StickerItem }) {
  const img = useImage(stickerUrl(item.sticker));
  if (!img) return <Rect width={item.width} height={item.height} fill="transparent" />;
  return (
    <KImage
      image={img}
      x={item.flipX ? item.width : 0}
      width={item.width}
      height={item.height}
      scaleX={item.flipX ? -1 : 1}
      shadowColor="#000"
      shadowOpacity={0.12}
      shadowBlur={4}
      shadowOffsetY={2}
    />
  );
}
