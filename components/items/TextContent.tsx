"use client";

import Konva from "konva";
import { useMemo } from "react";
import { Rect, Text } from "react-konva";
import { fontFamily } from "@/lib/fonts";
import { useBoard } from "@/lib/store";
import type { TextItem } from "@/lib/types";

export function TextContent({ item }: { item: TextItem }) {
  const fontsVersion = useBoard((s) => s.fontsVersion);
  const padding = item.background ? item.fontSize * 0.28 : 0;

  const props = {
    text: item.text || " ",
    width: item.width,
    fontFamily: fontFamily(item.font),
    fontSize: item.fontSize,
    fontStyle: item.fontStyle,
    fill: item.fill,
    align: item.align,
    letterSpacing: item.letterSpacing,
    lineHeight: item.lineHeight,
    padding,
  };

  // Measure the wrapped height so the highlight box fits the text.
  const height = useMemo(() => {
    void fontsVersion;
    const t = new Konva.Text(props);
    const h = t.height();
    t.destroy();
    return h;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [item.text, item.width, item.font, item.fontSize, item.fontStyle, item.letterSpacing, item.lineHeight, padding, fontsVersion]);

  return (
    <>
      <Rect
        width={item.width}
        height={height}
        fill={item.background ?? "rgba(0,0,0,0.001)"}
        rotation={item.background ? -0.6 : 0}
        shadowColor="#000"
        shadowOpacity={item.background ? 0.15 : 0}
        shadowBlur={item.background ? 4 : 0}
        shadowOffsetY={item.background ? 2 : 0}
      />
      <Text {...props} />
    </>
  );
}
