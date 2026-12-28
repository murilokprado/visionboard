import { mulberry32 } from "./ransom";

const cache = new Map<string, HTMLCanvasElement>();

/** Procedurally generated, tileable texture used as a pattern fill on the board background. */
export function getTexture(kind: "paper" | "cork", dark: boolean): HTMLCanvasElement | null {
  if (typeof document === "undefined") return null;
  const key = `${kind}-${dark}`;
  const hit = cache.get(key);
  if (hit) return hit;

  const size = 256;
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const ctx = c.getContext("2d");
  if (!ctx) return null;
  const rnd = mulberry32(kind === "paper" ? 42 : 7);
  const img = ctx.createImageData(size, size);

  for (let i = 0; i < size * size; i++) {
    const n = rnd();
    let v: number;
    let a: number;
    if (kind === "paper") {
      v = n > 0.5 ? 255 : 0;
      a = Math.floor(Math.abs(n - 0.5) * (dark ? 34 : 46));
    } else {
      v = n > 0.55 ? 60 : n < 0.08 ? 255 : 30;
      a = n > 0.55 ? Math.floor((n - 0.55) * 230) : n < 0.08 ? 40 : 0;
    }
    img.data[i * 4] = v;
    img.data[i * 4 + 1] = v * (kind === "cork" ? 0.8 : 1);
    img.data[i * 4 + 2] = v * (kind === "cork" ? 0.6 : 1);
    img.data[i * 4 + 3] = a;
  }
  ctx.putImageData(img, 0, 0);

  if (kind === "cork") {
    // larger granules
    for (let i = 0; i < 900; i++) {
      const x = rnd() * size;
      const y = rnd() * size;
      const r = 0.6 + rnd() * 2.2;
      ctx.fillStyle = rnd() > 0.5 ? "rgba(70,40,15,0.35)" : "rgba(255,230,190,0.25)";
      ctx.beginPath();
      ctx.ellipse(x, y, r, r * (0.5 + rnd()), rnd() * Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // a few soft fibres
    ctx.strokeStyle = dark ? "rgba(255,255,255,0.03)" : "rgba(120,100,70,0.05)";
    for (let i = 0; i < 60; i++) {
      ctx.lineWidth = 0.5 + rnd();
      ctx.beginPath();
      const x = rnd() * size;
      const y = rnd() * size;
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + rnd() * 30 - 15, y + rnd() * 30 - 15, x + rnd() * 40 - 20, y + rnd() * 40 - 20);
      ctx.stroke();
    }
  }
  cache.set(key, c);
  return c;
}
