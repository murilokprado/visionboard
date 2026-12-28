import { makeText } from "./factory";
import { fontFamily, type FontKey } from "./fonts";
import { FORMATS, type BackgroundKey, type FormatKey } from "./formats";
import { TEMPLATE_TEXT, type Lang } from "./i18n";
import { STICKERS } from "./stickers";
import { uid, type FrameStyle, type Item, type RansomPalette, type TextItem } from "./types";

const base = (x: number, y: number, rotation = 0) => ({
  id: uid(),
  x,
  y,
  rotation,
  scaleX: 1,
  scaleY: 1,
  opacity: 1,
  locked: false,
  flipX: false,
});

function slot(x: number, y: number, w: number, h: number, frame: FrameStyle = "plain", rotation = 0, caption = ""): Item {
  return { ...base(x, y, rotation), type: "photo", src: null, width: w, height: h, frame, caption };
}

function sticker(name: string, x: number, y: number, rotation = 0, scale = 1): Item {
  const def = STICKERS.find((s) => s.name === name)!;
  return {
    ...base(x, y, rotation),
    scaleX: scale,
    scaleY: scale,
    type: "sticker",
    sticker: name,
    width: def.w,
    height: def.h,
  };
}

function ransom(text: string, x: number, y: number, fontSize: number, seed: number, rotation = 0, palette?: RansomPalette): Item {
  return { ...base(x, y, rotation), type: "ransom", text, fontSize, seed, ...(palette ? { palette } : {}) };
}

/** Playful magazine-cutout board (the original starter). */
function teen(lang: Lang): Item[] {
  const T = TEMPLATE_TEXT.teen[lang];
  return [
    // left column
    slot(24, 24, 320, 400),
    ransom(T.travels, 50, 34, 40, 11, -2),
    sticker("paperclip", 18, 430, -10),
    slot(40, 478, 250, 250, "polaroid", -4, T.caption),
    makeText("script", 34, 870, lang, T.year, { width: 330, fontSize: 46 }),
    sticker("heart-face", 210, 950, 8),

    // second column
    slot(380, 40, 240, 170, "gold", -3),
    slot(364, 290, 330, 390),
    sticker("tape", 450, 270, -4),
    slot(364, 712, 330, 360, "shadow"),
    sticker("pushpin", 330, 690, -12),

    // centre
    makeText("affirmation", 724, 34, lang, T.family, { width: 340, fontSize: 46, fill: "#8ea7c7" }),
    sticker("smiley", 1060, 20, 0, 0.9),
    ransom("vision\nboard", 728, 312, 60, 2027, -2),
    ransom("2027", 820, 600, 72, 77, 2),
    sticker("flower", 680, 560, -8),
    makeText("typewriter", 760, 712, lang, T.iam, { width: 300, fontSize: 26, background: null, align: "center" }),
    makeText("script", 1085, 520, lang, T.dream, { width: 230, fontSize: 38, fill: "#e86a9a", align: "center" }),
    slot(740, 830, 300, 250, "rounded"),

    // fourth column
    slot(1100, 120, 220, 170, "tape", 3),
    makeText("serif", 1085, 320, lang, T.money, { width: 260, fontSize: 40, align: "left" }),
    sticker("star-face", 1290, 430, 10, 0.75),
    slot(1080, 650, 250, 420),
    sticker("plane", 1000, 640, -12, 0.6),

    // right column
    slot(1370, 30, 200, 230, "polaroid", 3),
    sticker("gold-heart", 1300, 20, -10, 0.8),
    slot(1360, 420, 220, 300),
    makeText("headline", 1340, 750, lang, T.health, { width: 250, fontSize: 96 }),
    slot(1360, 860, 220, 210, "plain"),
    sticker("sparkle", 1040, 250, 0, 0.7),
  ];
}

/** Elegant, warm board: gold frames, polaroids, serif and script type. */
function woman(lang: Lang): Item[] {
  const T = TEMPLATE_TEXT.woman[lang];
  const rose = "#b0577a";
  const ink = "#3b2a22";
  return [
    // left column
    slot(40, 40, 330, 240, "gold", -2),
    sticker("flower", 320, 300, -10, 0.8),
    slot(60, 400, 260, 260, "polaroid", 4, T.caption),
    makeText("script", 40, 790, lang, T.quote, { font: "homemade", fontSize: 26, width: 380, fill: "#8a4a5e", lineHeight: 1.5 }),
    sticker("ticket", 180, 950, -6, 0.8),

    // centre-left
    ransom(T.title, 470, 40, 78, 2701, -2, "pastel"),
    sticker("sparkle", 1010, 40, 0, 0.6),
    slot(430, 210, 300, 380, "shadow"),
    slot(430, 640, 260, 240, "polaroid", -3),
    makeText("script", 440, 980, lang, T.family, { fontSize: 46, width: 320, fill: rose, align: "center" }),
    sticker("flower", 690, 700, 14, 0.6),

    // centre-right
    makeText("serif", 770, 190, lang, T.career, { fontStyle: "italic", fontSize: 46, width: 380, fill: ink, align: "left" }),
    slot(780, 320, 340, 240, "rounded"),
    makeText("serif", 770, 590, lang, T.iam, { font: "dmSerif", fontSize: 36, width: 360, fill: rose, align: "left" }),
    sticker("house", 1120, 560, 4, 0.65),
    slot(770, 720, 300, 330, "tape", 2),

    // right column
    sticker("gold-heart", 1120, 30, -12, 0.8),
    slot(1190, 40, 380, 300),
    makeText("typewriter", 1200, 370, lang, T.money, { fontSize: 28, width: 330, background: "#ffffff" }),
    makeText("headline", 1170, 446, lang, T.wellness, { font: "playfair", fontSize: 56, width: 400, letterSpacing: 4, fill: ink }),
    makeText("typewriter", 1170, 540, lang, T.routine, { fontSize: 21, width: 400, background: null, align: "center", fill: "#6b4a3a" }),
    slot(1200, 610, 220, 270, "gold", 3),
    sticker("lips", 1450, 690, 12, 0.9),
    makeText("script", 1150, 960, lang, T.selfcare, { fontSize: 40, width: 280, fill: "#c0587e", align: "center" }),
    sticker("coffee", 1450, 950, -6, 0.9),
  ];
}

/** Bold, dark board: heavy condensed type, mono cut-outs, gold accents. */
function man(lang: Lang): Item[] {
  const T = TEMPLATE_TEXT.man[lang];
  const light = "#f5f2ea";
  const gold = "#d4af5a";
  return [
    // left column
    slot(30, 30, 360, 260, "shadow"),
    sticker("laptop", 290, 220, 6, 0.6),
    makeText("affirmation", 40, 316, lang, T.business, { font: "archivo", fontSize: 40, width: 360, fill: gold }),
    slot(50, 430, 300, 330, "tape", -2),
    sticker("ticket", 240, 720, -8, 0.7),
    makeText("typewriter", 40, 820, lang, T.iam, {
      font: "spaceMono",
      fontStyle: "bold",
      fontSize: 26,
      width: 330,
      background: light,
      fill: "#111111",
    }),
    sticker("check", 300, 980, 0, 0.8),

    // centre
    makeText("headline", 560, 40, lang, T.discipline, { fontSize: 84, width: 480, fill: light, letterSpacing: 2 }),
    sticker("plane", 1060, 60, 10, 0.7),
    slot(420, 230, 170, 200, "polaroid", -4, T.caption),
    ransom(T.title, 640, 290, 74, 1984, -2, "mono"),
    sticker("dumbbell-dark", 1000, 470, 0, 0.8),
    slot(410, 580, 360, 290, "shadow"),
    makeText("typewriter", 430, 890, lang, T.car, { font: "spaceMono", fontSize: 28, width: 300, background: null, fill: light }),
    sticker("car", 520, 950, 0, 0.9),
    slot(820, 600, 300, 240, "tape", 2),
    makeText("headline", 800, 862, lang, T.gym, { fontSize: 64, width: 340, fill: light }),
    makeText("serif", 780, 1000, lang, T.quote, { font: "dmSerif", fontStyle: "italic", fontSize: 30, width: 380, fill: "#c8c3b8" }),

    // right column
    slot(1180, 40, 390, 280),
    sticker("mountain", 1090, 230, -4, 0.8),
    makeText("typewriter", 1190, 344, lang, T.travel, { font: "specialElite", fontSize: 30, width: 300, background: "#c8a57a", fill: "#1b1610" }),
    makeText("affirmation", 1170, 430, lang, T.money, { font: "archivo", fontSize: 50, width: 400, fill: gold }),
    slot(1180, 570, 250, 310, "shadow"),
    sticker("trophy", 1450, 600, 6, 0.9),
    sticker("chart-up", 1440, 760, -4, 0.7),
    makeText("typewriter", 1180, 910, lang, T.read, { fontSize: 24, width: 230, background: light, fill: "#111111" }),
    sticker("watch", 1440, 930, 12, 0.8),
    sticker("money", 1270, 990, -8, 0.6),
  ];
}


// ---------- word strips: text on a paper background sized to the words ----------

let measureCtx: CanvasRenderingContext2D | null | undefined;
function textWidth(text: string, font: FontKey, size: number, style: string, letterSpacing: number): number {
  const lines = text.split("\n");
  if (typeof document === "undefined") return Math.max(...lines.map((l) => l.length)) * size * 0.6;
  if (measureCtx === undefined) measureCtx = document.createElement("canvas").getContext("2d");
  if (!measureCtx) return Math.max(...lines.map((l) => l.length)) * size * 0.6;
  measureCtx.font = `${style.includes("italic") ? "italic " : ""}${style.includes("bold") ? "700" : "400"} ${size}px ${fontFamily(font)}`;
  return Math.max(...lines.map((l) => measureCtx!.measureText(l).width + letterSpacing * l.length));
}

interface StripOpts {
  font: FontKey;
  size: number;
  fill: string;
  bg?: string | null;
  style?: TextItem["fontStyle"];
  rot?: number;
  align?: TextItem["align"];
  ls?: number;
  lh?: number;
}

function strip(lang: Lang, x: number, y: number, text: string, o: StripOpts): Item {
  const bg = o.bg === undefined ? "#fbf7ee" : o.bg;
  const pad = bg ? o.size * 0.28 : 0;
  // generous slack so Konva never wraps a strip meant to be one line
  const slack = Math.max(10, o.size * 0.12);
  const style = o.style ?? "normal";
  const ls = o.ls ?? 0;
  const width = Math.ceil(textWidth(text, o.font, o.size, style, ls) + pad * 2 + slack);
  const t = makeText("serif", x, y, lang, text, {
    font: o.font,
    fontSize: o.size,
    fill: o.fill,
    background: bg,
    fontStyle: style,
    align: o.align ?? "left",
    letterSpacing: ls,
    lineHeight: o.lh ?? 1.05,
    width,
  });
  return { ...t, rotation: o.rot ?? 0 };
}

/** Bright poster board covered in cut-out words: Mind · Body · Spirit. */
function mindful(lang: Lang): Item[] {
  const T = TEMPLATE_TEXT.mindful[lang];
  const W = "#ffffff";
  const C = "#fbf3df";
  const orange = "#e8552b";
  const green = "#3f9b3a";
  return [
    // MIND column
    slot(14, 24, 150, 130, "plain", -2),
    strip(lang, 178, 22, T.mind, { font: "archivo", size: 80, fill: "#e9a21a", bg: "#fff6dc", rot: -1 }),
    strip(lang, 14, 196, T.power, { font: "archivo", size: 56, fill: "#141414", bg: W, lh: 0.95 }),
    strip(lang, 330, 196, T.silence, { font: "playfair", size: 38, fill: "#2b2622", bg: C, style: "italic", rot: 2 }),
    strip(lang, 280, 330, T.mindfulness, { font: "dmSerif", size: 48, fill: "#141414", bg: W }),
    strip(lang, 20, 444, T.growth, { font: "archivo", size: 28, fill: orange, bg: W, rot: -1 }),
    strip(lang, 10, 530, T.practice, { font: "inter", size: 38, fill: "#93bf3a", bg: W, style: "bold" }),
    strip(lang, 160, 612, T.enough, { font: "archivo", size: 28, fill: "#141414", bg: C, rot: 1 }),
    strip(lang, 14, 676, T.acceptance, { font: "inter", size: 50, fill: "#d27fb0", bg: W, style: "bold" }),
    strip(lang, 0, 790, T.connection, { font: "archivo", size: 66, fill: "#141414", bg: W, rot: -1 }),
    strip(lang, 10, 900, T.empowerment, { font: "inter", size: 40, fill: orange, bg: W, style: "bold" }),
    strip(lang, 20, 966, T.income, { font: "inter", size: 40, fill: orange, bg: W, style: "bold", rot: 2 }),
    strip(lang, 210, 970, T.opportunities, { font: "inter", size: 40, fill: orange, bg: W, style: "bold", rot: -2 }),
    strip(lang, 10, 1034, T.prosperity, { font: "inter", size: 22, fill: "#141414", bg: W, style: "bold" }),

    // BODY column
    sticker("paperclip", 1000, -30, 90, 0.8),
    strip(lang, 640, 18, T.body, { font: "archivo", size: 92, fill: "#ff8a1f", bg: "#fff6dc", rot: 1 }),
    slot(560, 200, 210, 230, "plain", 2),
    strip(lang, 566, 452, T.quote, { font: "spaceMono", size: 13, fill: "#2b2622", bg: C, align: "center", lh: 1.25 }),
    strip(lang, 800, 210, T.health, { font: "inter", size: 50, fill: green, bg: W, style: "bold" }),
    strip(lang, 790, 300, T.selfcare, { font: "dmSerif", size: 72, fill: "#141414", bg: C, rot: -1 }),
    strip(lang, 800, 430, T.move, { font: "playfair", size: 38, fill: "#2b2622", bg: C, style: "italic", align: "center", rot: -2 }),
    strip(lang, 1000, 420, T.calm, { font: "archivo", size: 38, fill: "#141414", bg: W, lh: 0.95 }),
    slot(560, 560, 220, 210, "rounded", -3),
    strip(lang, 800, 590, T.selflove, { font: "playfair", size: 40, fill: "#2b2622", bg: W, style: "italic", rot: 1 }),
    strip(lang, 600, 790, T.resilience, { font: "inter", size: 46, fill: orange, bg: W, style: "bold", rot: -1 }),
    slot(560, 870, 190, 170, "plain", 2),
    strip(lang, 790, 880, T.flexibility, { font: "archivo", size: 36, fill: "#141414", bg: W }),
    strip(lang, 780, 950, T.meaning, { font: "playfair", size: 32, fill: "#2b2622", bg: C, style: "italic", align: "center" }),
    sticker("rainbow", 980, 700, -8, 0.7),

    // SPIRIT column
    strip(lang, 1170, 22, T.spirit, { font: "archivo", size: 66, fill: "#8b8a52", bg: W, rot: -1 }),
    strip(lang, 1210, 170, T.becoming, { font: "inter", size: 40, fill: "#141414", bg: W }),
    slot(1200, 250, 190, 150, "plain", -2),
    strip(lang, 1400, 300, T.inspiration, { font: "inter", size: 30, fill: "#5a3a7c", bg: W, style: "bold", rot: 3 }),
    strip(lang, 1250, 440, T.peace, { font: "playfair", size: 28, fill: "#2b2622", bg: C, align: "center" }),
    slot(1230, 540, 250, 330, "plain", 1),
    strip(lang, 1160, 890, T.friendship, { font: "archivo", size: 54, fill: "#141414", bg: W, rot: -1 }),
    strip(lang, 1200, 980, T.purpose, { font: "inter", size: 38, fill: "#3f74bf", bg: W, style: "bold" }),
    strip(lang, 1250, 1046, T.beginnings, { font: "inter", size: 32, fill: orange, bg: W, style: "bold", rot: -1 }),
    strip(lang, 1010, 1040, T.boundaries, { font: "playfair", size: 22, fill: "#2b2622", bg: C, style: "italic", align: "center", rot: 2 }),
    strip(lang, 470, 1044, T.money, { font: "archivo", size: 30, fill: "#2a9d3a", bg: W, ls: 2 }),
    sticker("sun", 1500, 860, 0, 0.6),
    sticker("doodle-heart", 1490, 620, 10, 0.8),
  ];
}

/** Busy clip-art style board: big glossy title, tags and stickers everywhere. */
function bold(lang: Lang): Item[] {
  const T = TEMPLATE_TEXT.bold[lang];
  const W = "#ffffff";
  return [
    // top row
    slot(14, 14, 400, 300, "tape", -1),
    ransom(T.traveling, 30, 24, 46, 314, -3),
    strip(lang, 60, 150, T.italy, { font: "spaceMono", size: 30, fill: "#1d1b19", bg: W, style: "bold", ls: 8, rot: -2 }),
    strip(lang, 280, 250, T.energy, { font: "archivo", size: 40, fill: "#e8572a", bg: "#fff6dc", rot: 3 }),
    strip(lang, 440, 22, T.moneyFlows, { font: "archivo", size: 24, fill: "#1d1b19", bg: "#f7a1c4", align: "center", rot: -5 }),
    strip(lang, 640, 90, T.love, { font: "marker", size: 56, fill: "#e0517f", bg: null, rot: -8 }),
    ransom(T.money, 760, 14, 54, 52, 2),
    strip(lang, 790, 114, T.million, { font: "spaceMono", size: 24, fill: "#1d1b19", bg: "#e5efc6", style: "bold" }),
    strip(lang, 440, 128, T.dream, { font: "archivo", size: 36, fill: "#2f8f8f", bg: W, rot: 1 }),
    strip(lang, 1070, 104, T.power, { font: "playfair", size: 42, fill: W, bg: "#141414", style: "bold italic", rot: -2 }),
    slot(1186, 14, 400, 300, "plain", 1),
    strip(lang, 1210, 34, T.letsGo, { font: "archivo", size: 28, fill: W, bg: "#151515", lh: 1 }),

    // title block
    strip(lang, 600, 190, T.year, { font: "dmSerif", size: 170, fill: "#f4f4f6", bg: "#151515", ls: 6, rot: -1 }),
    strip(lang, 520, 450, T.vision, { font: "abril", size: 140, fill: "#c9962b", bg: null, ls: 4 }),
    strip(lang, 600, 616, T.sub, { font: "archivo", size: 30, fill: "#151515", bg: null, ls: 4 }),
    sticker("sparkle", 1110, 200, 0, 0.7),

    // left
    slot(14, 340, 300, 250, "shadow"),
    sticker("watch", 300, 360, 14, 1),
    strip(lang, 40, 590, T.health, { font: "archivo", size: 50, fill: "#c0392b", bg: W, align: "center", rot: -6, lh: 1 }),
    slot(14, 740, 380, 350, "plain", -1),
    strip(lang, 50, 1010, T.doThis, { font: "archivo", size: 34, fill: W, bg: "#151515" }),

    // centre bottom
    ransom(T.life, 420, 730, 56, 909, -2),
    sticker("star-face", 640, 690, 12, 0.6),
    slot(720, 700, 380, 390, "shadow", 1),
    strip(lang, 750, 730, T.story, { font: "archivo", size: 28, fill: "#c0392b", bg: "#fff6dc", align: "center", rot: -3 }),
    strip(lang, 930, 990, T.manifest, { font: "caveat", size: 64, fill: "#1f3d73", bg: W, style: "bold", rot: -6 }),

    // right
    strip(lang, 1200, 340, T.peace, { font: "dmSerif", size: 50, fill: W, bg: "#2f5d50" }),
    strip(lang, 1380, 350, T.relax, { font: "archivo", size: 46, fill: W, bg: "#2f8f8f", rot: 3 }),
    slot(1186, 450, 400, 260, "plain", -1),
    strip(lang, 1300, 676, T.boss, { font: "marker", size: 44, fill: "#151515", bg: null, rot: -6 }),
    strip(lang, 1120, 790, T.start, { font: "archivo", size: 20, fill: W, bg: "#f26d8f", align: "center", rot: 4, lh: 1.1 }),
    strip(lang, 1384, 800, T.destiny, { font: "archivo", size: 21, fill: W, bg: "#4a6fa5", align: "center", lh: 1.05 }),
    slot(1186, 900, 400, 190, "plain"),
    strip(lang, 1236, 1010, T.house, { font: "archivo", size: 32, fill: W, bg: "#151515", ls: 2 }),
    sticker("dumbbell-dark", 330, 620, 0, 0.6),
    sticker("house", 1480, 860, 6, 0.6),
  ];
}

/** Calm neutral scrapbook: grid of torn-paper photos and an elegant serif title. */
function neutral(lang: Lang): Item[] {
  const T = TEMPLATE_TEXT.neutral[lang];
  const brown = "#6b4a2e";
  return [
    // row 1
    slot(10, 10, 360, 300, "torn", -1),
    slot(392, 6, 400, 330, "torn", 1),
    slot(812, 12, 360, 300, "torn", -1.5),
    slot(1194, 8, 390, 330, "torn", 1),
    // row 2
    slot(10, 352, 380, 370, "torn", 1),
    slot(420, 378, 420, 300, "torn", -1),
    slot(866, 370, 320, 330, "torn", 1.5),
    slot(1208, 360, 380, 380, "torn", -1),
    // row 3
    slot(10, 762, 420, 320, "torn", -1),
    slot(452, 752, 520, 330, "torn", 1),
    slot(996, 770, 260, 310, "torn", -1.5),
    slot(1278, 762, 310, 320, "torn", 1),
    // title
    strip(lang, 640, 300, T.vision, { font: "playfair", size: 170, fill: brown, bg: "#ffffff", rot: -1 }),
    strip(lang, 380, 560, T.board, { font: "playfair", size: 170, fill: brown, bg: "#ffffff", style: "italic", rot: 1 }),
    strip(lang, 930, 760, T.year, { font: "playfair", size: 80, fill: brown, bg: "#ffffff", rot: -1 }),
    // paper flowers
    sticker("paper-flower", 300, 270, 10, 0.95),
    sticker("paper-flower", 1470, 330, -8, 0.9),
    sticker("paper-flower", -10, 700, 20, 0.9),
    sticker("paper-flower", 960, 900, -15, 0.85),
    sticker("paper-flower", 1150, 300, 5, 0.6),
  ];
}

// ---------- story versions: designed on a 1080×1920 grid ----------
// Instagram covers roughly the top 220px (profile bar) and bottom 260px (reply box),
// so those bands only hold decoration. Text is ≥ 40px so it reads full-screen on a phone.

function teenStory(lang: Lang): Item[] {
  const T = TEMPLATE_TEXT.teen[lang];
  return [
    sticker("gold-heart", 70, 110, -10, 0.9),
    sticker("sparkle", 480, 120, 0, 0.8),
    sticker("smiley", 880, 80, 0, 0.9),

    ransom("vision\nboard", 50, 236, 84, 2027, -2),
    ransom("2027", 620, 250, 110, 77, 3),
    sticker("flower", 920, 420, -8, 0.7),

    slot(60, 530, 440, 400, "polaroid", -4, T.caption),
    sticker("pushpin", 250, 500, -12, 1),
    makeText("affirmation", 570, 500, lang, T.family, { width: 460, fontSize: 44, fill: "#8ea7c7" }),
    makeText("serif", 570, 716, lang, T.money, { width: 460, fontSize: 44, align: "left" }),
    slot(600, 830, 410, 290, "tape", 3),

    ransom(T.travels, 70, 1030, 70, 11, -2),
    sticker("plane", 400, 1000, -12, 0.7),
    slot(60, 1150, 460, 360, "shadow"),
    makeText("typewriter", 580, 1150, lang, T.iam, { width: 450, fontSize: 40, background: null, align: "center" }),
    makeText("script", 570, 1320, lang, T.dream, { width: 470, fontSize: 56, fill: "#e86a9a", align: "center" }),
    slot(620, 1460, 380, 190, "gold", -3),
    makeText("headline", 60, 1530, lang, T.health, { width: 470, fontSize: 112 }),

    sticker("heart-face", 120, 1700, 8, 0.9),
    sticker("star-face", 820, 1720, 10, 0.8),
  ];
}

function womanStory(lang: Lang): Item[] {
  const T = TEMPLATE_TEXT.woman[lang];
  const rose = "#b0577a";
  const ink = "#3b2a22";
  return [
    sticker("sparkle", 110, 130, 0, 0.7),
    sticker("gold-heart", 900, 110, -12, 0.9),

    ransom(T.title, 200, 236, 110, 2701, -2, "pastel"),

    slot(60, 420, 500, 380, "gold", -2),
    makeText("serif", 620, 420, lang, T.career, { fontStyle: "italic", fontSize: 56, width: 410, fill: ink, align: "left" }),
    slot(650, 640, 350, 290, "polaroid", 4, T.caption),
    sticker("flower", 540, 790, -10, 0.8),
    makeText("script", 50, 870, lang, T.quote, { font: "homemade", fontSize: 42, width: 580, fill: "#8a4a5e", lineHeight: 1.4 }),

    slot(60, 1060, 450, 330, "shadow"),
    makeText("typewriter", 580, 1060, lang, T.money, { fontSize: 37, width: 470, background: "#ffffff" }),
    makeText("headline", 570, 1150, lang, T.wellness, { font: "playfair", fontSize: 66, width: 490, letterSpacing: 4, fill: ink }),
    makeText("typewriter", 560, 1240, lang, T.routine, { fontSize: 27, width: 500, background: null, align: "center", fill: "#6b4a3a" }),
    slot(610, 1330, 400, 290, "gold", 3),
    makeText("serif", 60, 1420, lang, T.iam, { font: "dmSerif", fontSize: 48, width: 500, fill: rose, align: "left" }),
    makeText("script", 60, 1555, lang, T.family, { fontSize: 58, width: 500, fill: rose, align: "left" }),

    sticker("ticket", 110, 1720, -6, 0.9),
    sticker("lips", 840, 1690, 12, 1),
  ];
}

function manStory(lang: Lang): Item[] {
  const T = TEMPLATE_TEXT.man[lang];
  const light = "#f5f2ea";
  const gold = "#d4af5a";
  return [
    sticker("check", 90, 120, 0, 0.8),
    sticker("plane", 860, 100, 10, 0.8),

    makeText("headline", 50, 232, lang, T.discipline, { fontSize: 104, width: 980, fill: light, letterSpacing: 2 }),

    slot(50, 480, 560, 400, "shadow"),
    ransom(T.title, 640, 500, 76, 1984, -2, "mono"),
    sticker("dumbbell-dark", 690, 790, 0, 0.9),

    makeText("affirmation", 50, 910, lang, T.business, { font: "archivo", fontSize: 52, width: 560, fill: gold }),
    slot(690, 880, 320, 250, "polaroid", 4, T.caption),
    sticker("laptop", 470, 1010, 6, 0.65),
    slot(50, 1070, 560, 350, "tape", -2),
    makeText("headline", 650, 1290, lang, T.gym, { fontSize: 76, width: 400, fill: light }),

    makeText("typewriter", 50, 1460, lang, T.iam, {
      font: "spaceMono",
      fontStyle: "bold",
      fontSize: 40,
      width: 540,
      background: light,
      fill: "#111111",
    }),
    makeText("affirmation", 620, 1460, lang, T.money, { font: "archivo", fontSize: 52, width: 420, fill: gold }),

    sticker("trophy", 110, 1700, 6, 0.9),
    sticker("car", 560, 1720, 0, 1),
  ];
}

function mindfulStory(lang: Lang): Item[] {
  const T = TEMPLATE_TEXT.mindful[lang];
  const W = "#ffffff";
  const C = "#fbf3df";
  const orange = "#e8552b";
  const green = "#3f9b3a";
  return [
    sticker("sun", 90, 100, 0, 0.7),
    sticker("doodle-heart", 900, 110, 10, 0.8),

    // MIND
    strip(lang, 60, 236, T.mind, { font: "archivo", size: 120, fill: "#e9a21a", bg: "#fff6dc", rot: -1 }),
    slot(650, 240, 370, 290, "plain", -2),
    strip(lang, 60, 410, T.power, { font: "archivo", size: 64, fill: "#141414", bg: W, lh: 0.95 }),
    strip(lang, 360, 410, T.silence, { font: "playfair", size: 46, fill: "#2b2622", bg: C, style: "italic", rot: 2 }),
    strip(lang, 360, 560, T.mindfulness, { font: "dmSerif", size: 56, fill: "#141414", bg: W }),
    strip(lang, 50, 650, T.growth, { font: "archivo", size: 42, fill: orange, bg: W, rot: -1 }),
    strip(lang, 560, 722, T.acceptance, { font: "inter", size: 48, fill: "#d27fb0", bg: W, style: "bold" }),

    // BODY
    strip(lang, 520, 812, T.body, { font: "archivo", size: 110, fill: "#ff8a1f", bg: "#fff6dc", rot: 1 }),
    slot(50, 810, 430, 330, "plain", 2),
    strip(lang, 530, 980, T.health, { font: "inter", size: 56, fill: green, bg: W, style: "bold" }),
    strip(lang, 520, 1066, T.selfcare, { font: "dmSerif", size: 72, fill: "#141414", bg: C, rot: -1 }),
    strip(lang, 50, 1176, T.move, { font: "playfair", size: 44, fill: "#2b2622", bg: C, style: "italic", align: "center", rot: -2 }),
    strip(lang, 320, 1190, T.resilience, { font: "inter", size: 46, fill: orange, bg: W, style: "bold", rot: -1 }),

    // SPIRIT
    strip(lang, 60, 1310, T.spirit, { font: "archivo", size: 100, fill: "#8b8a52", bg: W, rot: -1 }),
    slot(700, 1300, 320, 320, "plain", 1),
    strip(lang, 60, 1450, T.friendship, { font: "archivo", size: 62, fill: "#141414", bg: W, rot: -1 }),
    strip(lang, 60, 1556, T.purpose, { font: "inter", size: 46, fill: "#3f74bf", bg: W, style: "bold" }),

    sticker("rainbow", 420, 1700, -8, 0.9),
    sticker("paperclip", 900, 1680, 20, 0.9),
  ];
}

function boldStory(lang: Lang): Item[] {
  const T = TEMPLATE_TEXT.bold[lang];
  const W = "#ffffff";
  return [
    sticker("star-face", 90, 100, 12, 0.7),
    sticker("sparkle", 920, 110, 0, 0.8),

    ransom(T.traveling, 50, 236, 56, 314, -3),
    strip(lang, 600, 246, T.moneyFlows, { font: "archivo", size: 40, fill: "#1d1b19", bg: "#f7a1c4", align: "center", rot: -5 }),

    strip(lang, 230, 380, T.year, { font: "dmSerif", size: 200, fill: "#f4f4f6", bg: "#151515", ls: 6, rot: -1 }),
    strip(lang, 180, 716, T.vision, { font: "abril", size: 170, fill: "#c9962b", bg: null, ls: 4 }),
    strip(lang, 230, 920, T.sub, { font: "archivo", size: 40, fill: "#151515", bg: null, ls: 4 }),

    slot(50, 1010, 480, 330, "tape", -1),
    strip(lang, 80, 1030, T.italy, { font: "spaceMono", size: 40, fill: "#1d1b19", bg: W, style: "bold", ls: 8, rot: -2 }),
    strip(lang, 300, 1290, T.energy, { font: "archivo", size: 48, fill: "#e8572a", bg: "#fff6dc", rot: 3 }),
    slot(580, 1010, 450, 310, "shadow", 1),
    strip(lang, 610, 1030, T.letsGo, { font: "archivo", size: 40, fill: W, bg: "#151515", lh: 1 }),

    ransom(T.money, 60, 1390, 66, 52, 2),
    strip(lang, 80, 1500, T.million, { font: "spaceMono", size: 40, fill: "#1d1b19", bg: "#e5efc6", style: "bold" }),
    strip(lang, 640, 1350, T.health, { font: "archivo", size: 60, fill: "#c0392b", bg: W, align: "center", rot: -6, lh: 1 }),
    strip(lang, 620, 1530, T.boss, { font: "marker", size: 60, fill: "#151515", bg: null, rot: -6 }),
    strip(lang, 80, 1574, T.manifest, { font: "caveat", size: 72, fill: "#1f3d73", bg: W, style: "bold", rot: -6 }),

    sticker("watch", 130, 1700, 14, 0.9),
    sticker("dumbbell-dark", 470, 1730, 0, 0.8),
    sticker("house", 860, 1700, 6, 0.9),
  ];
}

function neutralStory(lang: Lang): Item[] {
  const T = TEMPLATE_TEXT.neutral[lang];
  const brown = "#6b4a2e";
  return [
    // a full-bleed collage: the outer rows sit partly under Instagram's bars on purpose
    slot(20, 40, 510, 500, "torn", -1),
    slot(550, 30, 510, 520, "torn", 1),
    slot(20, 590, 500, 480, "torn", 1),
    slot(560, 610, 500, 460, "torn", -1),
    slot(20, 1130, 520, 500, "torn", 1),
    slot(560, 1140, 500, 490, "torn", -1.5),
    slot(20, 1680, 500, 220, "torn", -1),
    slot(540, 1690, 520, 210, "torn", 1),

    strip(lang, 110, 600, T.vision, { font: "playfair", size: 200, fill: brown, bg: "#ffffff", rot: -1 }),
    strip(lang, 230, 926, T.board, { font: "playfair", size: 200, fill: brown, bg: "#ffffff", style: "italic", rot: 1 }),
    strip(lang, 700, 1262, T.year, { font: "playfair", size: 100, fill: brown, bg: "#ffffff", rot: -1 }),

    sticker("paper-flower", 440, 500, 10, 1.1),
    sticker("paper-flower", 920, 560, -8, 1),
    sticker("paper-flower", -20, 1060, 20, 1),
    sticker("paper-flower", 960, 1080, -15, 0.9),
    sticker("paper-flower", 470, 1600, 5, 0.9),
  ];
}

export type TemplateId = "teen" | "woman" | "man" | "mindful" | "bold" | "neutral";

export interface TemplateDef {
  id: TemplateId;
  background: BackgroundKey;
  accent: string;
  /** designed on the 1600×1100 grid */
  build: (lang: Lang) => Item[];
  /** designed on the 1080×1920 story grid */
  story: (lang: Lang) => Item[];
}

export const TEMPLATES: TemplateDef[] = [
  { id: "teen", background: "paper", accent: "#f08ab0", build: teen, story: teenStory },
  { id: "woman", background: "blush", accent: "#d9a35b", build: woman, story: womanStory },
  { id: "man", background: "charcoal", accent: "#2a2b2e", build: man, story: manStory },
  { id: "mindful", background: "poster", accent: "#2b7fd4", build: mindful, story: mindfulStory },
  { id: "bold", background: "white", accent: "#c9962b", build: bold, story: boldStory },
  { id: "neutral", background: "linen", accent: "#6b4a2e", build: neutral, story: neutralStory },
];

export const TEMPLATE_IDS = TEMPLATES.map((t) => t.id);

/**
 * Build a template for a board format. Stories get their own vertical design;
 * desktop and square scale the landscape design.
 */
export function buildForFormat(def: TemplateDef, lang: Lang, format: FormatKey): Item[] {
  if (format === "phone") return def.story(lang);
  const items = def.build(lang);
  if (format === "landscape") return items;
  const f = FORMATS[format];
  const sx = f.w / 1600;
  const sy = f.h / 1100;
  const k = Math.min(sx, sy);
  return items.map((it) => ({ ...it, x: it.x * sx, y: it.y * sy, scaleX: it.scaleX * k, scaleY: it.scaleY * k }));
}
