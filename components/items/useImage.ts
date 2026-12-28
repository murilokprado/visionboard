"use client";

import { useEffect, useState } from "react";

const cache = new Map<string, HTMLImageElement>();

export function useImage(src: string | null): HTMLImageElement | undefined {
  const [loaded, setLoaded] = useState<{ src: string; img: HTMLImageElement } | null>(null);

  useEffect(() => {
    if (!src || cache.has(src)) return;
    let cancelled = false;
    const img = new window.Image();
    img.onload = () => {
      cache.set(src, img);
      if (!cancelled) setLoaded({ src, img });
    };
    img.src = src;
    return () => {
      cancelled = true;
    };
  }, [src]);

  if (!src) return undefined;
  return cache.get(src) ?? (loaded?.src === src ? loaded.img : undefined);
}

/** Crop rectangle so an image covers a w×h box (like CSS object-fit: cover). */
export function coverCrop(img: HTMLImageElement, w: number, h: number) {
  const iw = img.naturalWidth || img.width;
  const ih = img.naturalHeight || img.height;
  const boxRatio = w / h;
  const imgRatio = iw / ih;
  if (imgRatio > boxRatio) {
    const cw = ih * boxRatio;
    return { x: (iw - cw) / 2, y: 0, width: cw, height: ih };
  }
  const ch = iw / boxRatio;
  return { x: 0, y: (ih - ch) / 2, width: iw, height: ch };
}
