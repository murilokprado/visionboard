"use client";

import { createContext, useContext, useMemo } from "react";
import { Rect } from "react-konva";
import { BACKGROUNDS, type BackgroundKey } from "@/lib/formats";
import { getTexture } from "@/lib/textures";

/** Lets items (e.g. empty photo slots) adapt their colours to a dark board. */
export const BoardThemeContext = createContext<{ dark: boolean }>({ dark: false });
export const useBoardTheme = () => useContext(BoardThemeContext);

export function BoardBackground({ bgKey, w, h }: { bgKey: BackgroundKey; w: number; h: number }) {
  const bg = Object.hasOwn(BACKGROUNDS, bgKey) ? BACKGROUNDS[bgKey] : BACKGROUNDS.paper;
  const texture = useMemo(() => (bg.texture ? getTexture(bg.texture, bg.dark) : null), [bg.texture, bg.dark]);
  return (
    <>
      <Rect name="bg" width={w} height={h} fill={bg.color} />
      {texture && (
        <Rect
          name="bg"
          width={w}
          height={h}
          fillPatternImage={texture as unknown as HTMLImageElement}
          fillPatternRepeat="repeat"
          opacity={bg.texture === "cork" ? 0.9 : 1}
        />
      )}
    </>
  );
}
