"use client";

import type Konva from "konva";
import { memo } from "react";
import { Group } from "react-konva";
import { useT } from "@/lib/i18n";
import { useBoard } from "@/lib/store";
import type { Item } from "@/lib/types";
import { PhotoContent } from "./PhotoContent";
import { RansomContent } from "./RansomContent";
import { StickerContent } from "./StickerContent";
import { TextContent } from "./TextContent";

function commitSelectedPositions(target: Konva.Node) {
  const s = useBoard.getState();
  const stage = target.getStage();
  const ids = s.selectedIds.includes(target.id()) ? s.selectedIds : [target.id()];
  const patches = ids
    .map((id) => {
      const n = stage?.findOne("#" + id);
      return n ? { id, patch: { x: n.x(), y: n.y() } } : null;
    })
    .filter((p): p is { id: string; patch: { x: number; y: number } } => p !== null);
  s.updateItems(patches);
}

function ItemNodeImpl({ item }: { item: Item }) {
  const t = useT();
  const select = useBoard((s) => s.select);
  const updateItem = useBoard((s) => s.updateItem);
  const setEditing = useBoard((s) => s.setEditing);
  const editing = useBoard((s) => s.editingId === item.id);

  const onSelect = (e: Konva.KonvaEventObject<MouseEvent | TouchEvent>) => {
    e.cancelBubble = true;
    const evt = e.evt as MouseEvent;
    select(item.id, !!(evt.shiftKey || evt.metaKey || evt.ctrlKey));
  };

  const onDbl = () => {
    if (item.type === "text" || item.type === "ransom") setEditing(item.id);
  };

  return (
    <Group
      id={item.id}
      name="item"
      x={item.x}
      y={item.y}
      rotation={item.rotation}
      scaleX={item.scaleX}
      scaleY={item.scaleY}
      opacity={editing ? item.opacity * 0.35 : item.opacity}
      draggable={!item.locked}
      onMouseDown={onSelect}
      onTouchStart={onSelect}
      onDblClick={onDbl}
      onDblTap={onDbl}
      onDragStart={() => {
        // make sure what you grab is what's selected
        const s = useBoard.getState();
        if (!s.selectedIds.includes(item.id)) s.select(item.id);
      }}
      onDragEnd={(e) => commitSelectedPositions(e.target)}
      onTransformEnd={(e) => {
        const n = e.target;
        updateItem(item.id, {
          x: n.x(),
          y: n.y(),
          rotation: n.rotation(),
          scaleX: n.scaleX(),
          scaleY: n.scaleY(),
        });
      }}
    >
      {item.type === "photo" && <PhotoContent item={item} slotLabel={t("slotLabel")} slotHint={t("slotHint")} />}
      {item.type === "text" && <TextContent item={item} />}
      {item.type === "ransom" && <RansomContent item={item} />}
      {item.type === "sticker" && <StickerContent item={item} />}
    </Group>
  );
}

export const ItemNode = memo(ItemNodeImpl);
