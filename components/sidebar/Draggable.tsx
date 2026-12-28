"use client";

import type { ReactNode } from "react";
import { addPayload } from "@/lib/actions";
import { DRAG_MIME, type DragPayload } from "@/lib/types";

/** A sidebar tile that can be dragged onto the board, or clicked/tapped to add it at the centre. */
export function Draggable({
  payload,
  children,
  className = "",
  title,
}: {
  payload: DragPayload;
  children: ReactNode;
  className?: string;
  title?: string;
}) {
  return (
    <button
      type="button"
      draggable
      title={title}
      onDragStart={(e) => {
        e.dataTransfer.setData(DRAG_MIME, JSON.stringify(payload));
        e.dataTransfer.effectAllowed = "copy";
      }}
      onClick={() => addPayload(payload)}
      className={`cursor-grab active:cursor-grabbing select-none transition hover:-translate-y-0.5 hover:shadow-md ${className}`}
    >
      {children}
    </button>
  );
}
