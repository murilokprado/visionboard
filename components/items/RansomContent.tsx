"use client";

import { useMemo } from "react";
import { Group, Rect, Text } from "react-konva";
import { layoutRansom } from "@/lib/ransom";
import { useBoard } from "@/lib/store";
import type { RansomItem } from "@/lib/types";

export function RansomContent({ item }: { item: RansomItem }) {
  const fontsVersion = useBoard((s) => s.fontsVersion);
  const layout = useMemo(() => {
    void fontsVersion;
    return layoutRansom(item.text || " ", item.fontSize, item.seed, item.palette);
  }, [item.text, item.fontSize, item.seed, item.palette, fontsVersion]);

  return (
    <>
      {/* invisible hit area so the whole word is easy to grab */}
      <Rect width={layout.width} height={layout.height} fill="transparent" />
      {layout.letters.map((l, i) => (
        <Group key={i} x={l.x + l.w / 2} y={l.y + l.h / 2} offsetX={l.w / 2} offsetY={l.h / 2} rotation={l.rotation}>
          {l.bg && (
            <Rect
              width={l.w}
              height={l.h}
              fill={l.bg}
              shadowColor="#000"
              shadowOpacity={0.2}
              shadowBlur={3}
              shadowOffsetX={1}
              shadowOffsetY={2}
            />
          )}
          <Text
            width={l.w}
            height={l.h}
            align="center"
            verticalAlign="middle"
            text={l.char}
            fontFamily={l.family}
            fontStyle={l.fontStyle}
            fontSize={l.size}
            fill={l.fill}
          />
        </Group>
      ))}
    </>
  );
}
