import type Konva from "konva";
import { FORMATS } from "./formats";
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

export async function exportBoardPNG(): Promise<void> {
  const stage = stageHolder.current;
  if (!stage) return;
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
  const url = stage.toDataURL({
    x: 0,
    y: 0,
    width: fmt.w * scale,
    height: fmt.h * scale,
    pixelRatio: fmt.exportScale / scale,
    mimeType: "image/png",
  });

  if (gridVisible) grid?.show();
  tr.forEach((t) => t.show());

  const a = document.createElement("a");
  a.href = url;
  a.download = `vision-board-2027-${state.format}.png`;
  document.body.appendChild(a);
  a.click();
  a.remove();
}
