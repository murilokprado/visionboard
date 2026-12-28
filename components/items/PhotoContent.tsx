"use client";

import { useMemo } from "react";
import { Group, Image as KImage, Line, Rect, Text } from "react-konva";
import { fontFamily } from "@/lib/fonts";
import { mulberry32 } from "@/lib/ransom";
import { useBoardTheme } from "../BoardBackground";
import type { PhotoItem } from "@/lib/types";
import { coverCrop, useImage } from "./useImage";

export function framePadding(item: PhotoItem) {
  switch (item.frame) {
    case "polaroid":
      return { l: 14, t: 14, r: 14, b: 70 };
    case "gold":
      return { l: 28, t: 28, r: 28, b: 28 };
    case "torn":
      return { l: 16, t: 16, r: 16, b: 16 };
    default:
      return { l: 0, t: 0, r: 0, b: 0 };
  }
}

/** frames whose empty slot sits directly on the board (no white/gold card behind it) */
function isBareFrame(f: PhotoItem["frame"]) {
  return f !== "polaroid" && f !== "gold" && f !== "torn";
}

function hashId(id: string) {
  let h = 2166136261;
  for (let i = 0; i < id.length; i++) h = Math.imul(h ^ id.charCodeAt(i), 16777619);
  return h >>> 0;
}

/** Jagged outline around a w×h card, like paper torn by hand. Deterministic per item. */
function tornOutline(w: number, h: number, seed: number): number[] {
  const rnd = mulberry32(seed);
  const pts: number[] = [];
  const step = 12;
  const jag = () => (rnd() - 0.2) * 7; // mostly outward bites
  for (let x = 0; x < w; x += step) pts.push(x, -jag());
  for (let y = 0; y < h; y += step) pts.push(w + jag(), y);
  for (let x = w; x > 0; x -= step) pts.push(x, h + jag());
  for (let y = h; y > 0; y -= step) pts.push(-jag(), y);
  return pts;
}

const GOLD = [0, "#f7e19a", 0.22, "#c8962e", 0.48, "#f6da84", 0.72, "#a6721e", 1, "#efcd6d"];

export function PhotoContent({ item, slotLabel, slotHint }: { item: PhotoItem; slotLabel: string; slotHint: string }) {
  const img = useImage(item.src);
  const { dark } = useBoardTheme();
  const slotOnDark = dark && isBareFrame(item.frame);
  const { width: w, height: h, frame } = item;
  const pad = framePadding(item);
  const totalW = w + pad.l + pad.r;
  const totalH = h + pad.t + pad.b;
  const torn = useMemo(
    () => (frame === "torn" ? tornOutline(totalW, totalH, hashId(item.id)) : null),
    [frame, totalW, totalH, item.id],
  );
  const radius = frame === "rounded" ? Math.min(w, h) * 0.08 : 0;
  const imageShadow =
    frame === "shadow"
      ? { shadowColor: "#000", shadowBlur: 26, shadowOpacity: 0.35, shadowOffsetX: 6, shadowOffsetY: 10 }
      : frame === "tape" || frame === "rounded"
        ? { shadowColor: "#000", shadowBlur: 8, shadowOpacity: 0.18, shadowOffsetY: 3 }
        : {};

  return (
    <>
      {torn && (
        <Line
          points={torn}
          closed
          fill="#fbfaf6"
          stroke="#e4ded2"
          strokeWidth={1}
          shadowColor="#000"
          shadowBlur={10}
          shadowOpacity={0.18}
          shadowOffsetY={3}
        />
      )}
      {frame === "polaroid" && (
        <Rect
          width={totalW}
          height={totalH}
          fill="#fdfcf8"
          shadowColor="#000"
          shadowBlur={14}
          shadowOpacity={0.22}
          shadowOffsetY={5}
        />
      )}
      {frame === "gold" && (
        <>
          <Rect
            width={totalW}
            height={totalH}
            fillLinearGradientStartPoint={{ x: 0, y: 0 }}
            fillLinearGradientEndPoint={{ x: totalW, y: totalH }}
            fillLinearGradientColorStops={GOLD}
            stroke="#8a5f16"
            strokeWidth={2}
            shadowColor="#000"
            shadowBlur={16}
            shadowOpacity={0.3}
            shadowOffsetY={6}
          />
          <Rect
            x={9}
            y={9}
            width={totalW - 18}
            height={totalH - 18}
            stroke="#fff4c8"
            strokeWidth={2}
            dash={[3, 7]}
            opacity={0.7}
          />
          <Rect x={pad.l - 5} y={pad.t - 5} width={w + 10} height={h + 10} fill="#6d4a12" stroke="#4a3109" strokeWidth={2} />
        </>
      )}

      {img ? (
        <KImage
          image={img}
          x={pad.l + (item.flipX ? w : 0)}
          y={pad.t}
          width={w}
          height={h}
          scaleX={item.flipX ? -1 : 1}
          crop={coverCrop(img, w, h)}
          cornerRadius={radius}
          {...imageShadow}
        />
      ) : (
        <Group x={pad.l} y={pad.t}>
          <Rect
            width={w}
            height={h}
            fill={frame === "polaroid" || frame === "torn" ? "#ece6da" : slotOnDark ? "rgba(255,255,255,0.06)" : "rgba(120,100,70,0.08)"}
            stroke={slotOnDark ? "#80858d" : "#a8977d"}
            strokeWidth={3}
            dash={[12, 9]}
            cornerRadius={radius}
          />
          <Text
            width={w}
            height={h}
            align="center"
            verticalAlign="middle"
            text={`+\n${slotLabel}\n${w > 180 ? slotHint : ""}`}
            fontFamily={fontFamily("inter")}
            fontSize={Math.max(14, Math.min(w, h) * 0.075)}
            lineHeight={1.3}
            fill={slotOnDark ? "#a9aeb6" : "#8f7f67"}
          />
        </Group>
      )}

      {frame === "polaroid" && item.caption && (
        <Text
          x={pad.l}
          y={pad.t + h + 8}
          width={w}
          height={pad.b - 12}
          align="center"
          verticalAlign="middle"
          text={item.caption}
          fontFamily={fontFamily("caveat")}
          fontSize={36}
          fill="#2b2622"
        />
      )}

      {frame === "tape" && (
        <>
          <Rect
            x={-26}
            y={14}
            width={110}
            height={34}
            rotation={-32}
            fill="rgba(239,226,191,0.86)"
            shadowColor="#000"
            shadowBlur={2}
            shadowOpacity={0.12}
          />
          <Rect
            x={w - 66}
            y={-26}
            width={110}
            height={34}
            rotation={32}
            fill="rgba(239,226,191,0.86)"
            shadowColor="#000"
            shadowBlur={2}
            shadowOpacity={0.12}
          />
        </>
      )}
    </>
  );
}
