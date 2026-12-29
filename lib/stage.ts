import type Konva from "konva";
import { FORMATS } from "./formats";
import { countEvent } from "./metrics";
import { useBoard } from "./store";

/** The live Konva stage, set by <Board />, used by the header to export. */
export const stageHolder: { current: Konva.Stage | null } = { current: null };

/** Board coordinates of the visible centre, with a little jitter so items don't stack exactly. */
export function boardCenter(): { x: number; y: number } {
  const f = FORMATS[useBoard.getState().format];
  return {
    x: f.w / 2 + (Math.random() - 0.5) * f.w * 0.2,
    y: f.h / 2 + (Math.random() - 0.5) * f.h * 0.2,
  };
}

const nextFrame = () => new Promise((r) => requestAnimationFrame(() => r(null)));

/** Render the board at export resolution (grid and selection handles hidden). */
export async function renderBoardBlob(): Promise<Blob | null> {
  const stage = stageHolder.current;
  if (!stage) return null;
  const state = useBoard.getState();
  const fmt = FORMATS[state.format];
  state.select(null);
  state.setEditing(null);
  await nextFrame();
  await nextFrame();

  const grid = stage.findOne(".grid");
  const gridVisible = grid?.visible();
  grid?.hide();
  const tr = stage.find("Transformer");
  tr.forEach((t) => t.hide());

  const scale = stage.scaleX();
  // render slightly larger than needed, then draw onto a canvas of the exact export size:
  // Konva rounds the canvas down, which gave e.g. 1079×1919 instead of 1080×1920
  const outW = Math.round(fmt.w * fmt.exportScale);
  const outH = Math.round(fmt.h * fmt.exportScale);
  let src: HTMLCanvasElement;
  try {
    src = stage.toCanvas({
      x: 0,
      y: 0,
      width: fmt.w * scale,
      height: fmt.h * scale,
      pixelRatio: (fmt.exportScale / scale) * 1.002,
    });
  } finally {
    if (gridVisible) grid?.show();
    tr.forEach((t) => t.show());
  }
  const out = document.createElement("canvas");
  out.width = outW;
  out.height = outH;
  const ctx = out.getContext("2d");
  if (!ctx) return null;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(src, 0, 0, outW, outH);
  return new Promise((resolve) => out.toBlob((b) => resolve(b), "image/png"));
}

export function boardFileName() {
  return `vision-board-2027-${useBoard.getState().format}.png`;
}

export function downloadBlob(blob: Blob, name = boardFileName()) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

export async function exportBoardPNG(): Promise<void> {
  const blob = await renderBoardBlob();
  if (!blob) return;
  downloadBlob(blob);
  countEvent({ name: "download", format: useBoard.getState().format });
}
