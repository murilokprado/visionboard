import { ImageResponse } from "next/og";

export const alt = "Vision Board 2027: drag, drop & manifest your year";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const TILES: { ch: string; bg: string; fg: string; rot: number }[] = [
  { ch: "V", bg: "#1d1b19", fg: "#faf7f2", rot: -6 },
  { ch: "I", bg: "#f6c9d8", fg: "#2b2420", rot: 4 },
  { ch: "S", bg: "#fff6d5", fg: "#b8322a", rot: -3 },
  { ch: "I", bg: "#cfe0f3", fg: "#1f3d73", rot: 6 },
  { ch: "O", bg: "#e5efc6", fg: "#3e5b1f", rot: -5 },
  { ch: "N", bg: "#f3cf4a", fg: "#1b1b1b", rot: 3 },
];

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "#ebe5da",
          gap: 28,
        }}
      >
        <div style={{ display: "flex", gap: 14 }}>
          {TILES.map((t, i) => (
            <div
              key={i}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                width: 118,
                height: 140,
                background: t.bg,
                color: t.fg,
                fontSize: 104,
                fontWeight: 800,
                transform: `rotate(${t.rot}deg)`,
                boxShadow: "3px 5px 10px rgba(0,0,0,0.18)",
              }}
            >
              {t.ch}
            </div>
          ))}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 22, fontSize: 92, fontWeight: 800 }}>
          <span style={{ color: "#e0517f" }}>board</span>
          <span style={{ background: "#1d1b19", color: "#ffffff", padding: "0 22px", borderRadius: 10 }}>2027</span>
        </div>
        <div style={{ display: "flex", fontSize: 34, color: "#6b5e4f" }}>
          Drag, drop &amp; manifest your year · Arraste, solte e manifeste seu ano
        </div>
      </div>
    ),
    { ...size },
  );
}
