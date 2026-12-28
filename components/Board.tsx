"use client";

import type Konva from "konva";
import { useEffect, useRef, useState } from "react";
import { Layer, Line, Stage, Transformer } from "react-konva";
import { addPayload, fillSlot, importPexelsPhoto } from "@/lib/actions";
import { BACKGROUNDS, FORMATS } from "@/lib/formats";
import { useT } from "@/lib/i18n";
import { stageHolder } from "@/lib/stage";
import { useBoard } from "@/lib/store";
import { parseDragPayload } from "@/lib/sanitize";
import { DRAG_MIME, type Item } from "@/lib/types";
import { filesToUploads } from "@/lib/upload";
import { BoardBackground, BoardThemeContext } from "./BoardBackground";
import { ItemNode } from "./items/ItemNode";
import { TextEditor } from "./TextEditor";

const ACCENT = "#e0517f";

function Grid({ w, h }: { w: number; h: number }) {
  const lines = [];
  const step = 50;
  for (let x = step; x < w; x += step)
    lines.push(<Line key={"x" + x} points={[x, 0, x, h]} stroke="#000" opacity={x % 200 === 0 ? 0.14 : 0.06} strokeWidth={1} />);
  for (let y = step; y < h; y += step)
    lines.push(<Line key={"y" + y} points={[0, y, w, y]} stroke="#000" opacity={y % 200 === 0 ? 0.14 : 0.06} strokeWidth={1} />);
  return <>{lines}</>;
}

function findEmptySlot(stage: Konva.Stage, items: Item[]): string | null {
  const pos = stage.getPointerPosition();
  if (!pos) return null;
  const shape = stage.getIntersection(pos);
  const group = shape?.findAncestor(".item", true);
  if (!group) return null;
  const it = items.find((i) => i.id === group.id());
  return it && it.type === "photo" && !it.src ? it.id : null;
}

export default function Board() {
  const t = useT();
  const items = useBoard((s) => s.items);
  const selectedIds = useBoard((s) => s.selectedIds);
  const format = useBoard((s) => s.format);
  const showGrid = useBoard((s) => s.showGrid);
  const fontsVersion = useBoard((s) => s.fontsVersion);
  const select = useBoard((s) => s.select);
  const background = useBoard((s) => s.background);
  const dark = BACKGROUNDS[background]?.dark ?? false;

  const wrapRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<Konva.Stage>(null);
  const trRef = useRef<Konva.Transformer>(null);
  const [box, setBox] = useState({ w: 800, h: 600 });
  const [dragOver, setDragOver] = useState(false);

  const fmt = FORMATS[format];
  const scale = Math.max(0.1, Math.min((box.w - 24) / fmt.w, (box.h - 24) / fmt.h));

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      setBox({ w: entry.contentRect.width, h: entry.contentRect.height });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    stageHolder.current = stageRef.current;
    return () => {
      stageHolder.current = null;
    };
  }, []);

  // attach transformer to the selected, unlocked nodes
  useEffect(() => {
    const tr = trRef.current;
    const stage = stageRef.current;
    if (!tr || !stage) return;
    const unlocked = new Set(items.filter((i) => !i.locked).map((i) => i.id));
    const nodes = selectedIds
      .filter((id) => unlocked.has(id))
      .map((id) => stage.findOne("#" + id))
      .filter((n): n is Konva.Node => !!n);
    tr.nodes(nodes);
    tr.getLayer()?.batchDraw();
  }, [selectedIds, items, fontsVersion]);

  const onDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const stage = stageRef.current;
    if (!stage) return;
    stage.setPointersPositions(e.nativeEvent);
    const pos = stage.getRelativePointerPosition() ?? { x: fmt.w / 2, y: fmt.h / 2 };
    const state = useBoard.getState();
    const slot = findEmptySlot(stage, state.items);

    if (e.dataTransfer.files?.length) {
      const ups = await filesToUploads(e.dataTransfer.files);
      if (!ups.length) return;
      state.addUploads(ups);
      ups.forEach((up, i) => {
        if (i === 0 && slot) fillSlot(slot, up);
        else addPayload({ kind: "upload", uploadId: up.id }, { x: pos.x + i * 40, y: pos.y + i * 40 });
      });
      return;
    }

    const payload = parseDragPayload(e.dataTransfer.getData(DRAG_MIME));
    if (!payload) return;
    if (payload.kind === "pexels" && slot) {
      const up = await importPexelsPhoto(payload.id);
      if (up) fillSlot(slot, up);
      return;
    }
    if (payload.kind === "upload" && slot) {
      const up = state.uploads.find((u) => u.id === payload.uploadId);
      if (up) fillSlot(slot, up);
      return;
    }
    addPayload(payload, pos);
  };

  const onStageDown = (e: Konva.KonvaEventObject<MouseEvent | TouchEvent>) => {
    const target = e.target;
    if (target === target.getStage() || target.name() === "bg") select(null);
  };

  return (
    <div
      ref={wrapRef}
      className="relative flex-1 min-h-0 flex items-center justify-center overflow-hidden"
      onDragOver={(e) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = "copy";
        if (!dragOver) setDragOver(true);
      }}
      onDragLeave={(e) => {
        if (e.currentTarget === e.target) setDragOver(false);
      }}
      onDrop={onDrop}
    >
      <div
        className="relative rounded-sm shadow-[0_10px_40px_-10px_rgba(60,40,20,0.45)] transition-[outline] duration-150"
        style={{
          width: fmt.w * scale,
          height: fmt.h * scale,
          outline: dragOver ? `3px dashed ${ACCENT}` : "3px dashed transparent",
          outlineOffset: 6,
        }}
      >
        <Stage
          ref={stageRef}
          width={fmt.w * scale}
          height={fmt.h * scale}
          scaleX={scale}
          scaleY={scale}
          onMouseDown={onStageDown}
          onTouchStart={onStageDown}
        >
          <Layer>
            <BoardBackground bgKey={background} w={fmt.w} h={fmt.h} />
          </Layer>
          <Layer key={fontsVersion}>
            <BoardThemeContext.Provider value={{ dark }}>
              {items.map((it) => (
                <ItemNode key={it.id} item={it} />
              ))}
            </BoardThemeContext.Provider>
            <Transformer
              ref={trRef}
              rotationSnaps={[0, 90, 180, 270]}
              rotationSnapTolerance={4}
              enabledAnchors={["top-left", "top-right", "bottom-left", "bottom-right"]}
              keepRatio
              anchorSize={12}
              anchorCornerRadius={6}
              anchorFill="#fff"
              anchorStroke={ACCENT}
              borderStroke={ACCENT}
              borderStrokeWidth={1.5}
              rotateAnchorOffset={28}
              shouldOverdrawWholeArea={selectedIds.length > 1}
              boundBoxFunc={(oldBox, newBox) => (Math.abs(newBox.width) < 24 || Math.abs(newBox.height) < 24 ? oldBox : newBox)}
            />
          </Layer>
          <Layer name="grid" listening={false} visible={showGrid}>
            <Grid w={fmt.w} h={fmt.h} />
          </Layer>
        </Stage>
        <TextEditor />
      </div>
      {items.length === 0 && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <p className="max-w-xs rounded-full bg-white/80 px-5 py-2 text-center text-sm text-stone-600 shadow-sm backdrop-blur">
            {t("emptyHint")}
          </p>
        </div>
      )}
    </div>
  );
}
