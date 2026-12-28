export interface StickerDef {
  name: string;
  w: number;
  h: number;
}

/** Display size on the board (board pixels). Files live in /public/stickers/{name}.svg */
export const STICKERS: StickerDef[] = [
  { name: "heart-face", w: 130, h: 130 },
  { name: "smiley", w: 120, h: 120 },
  { name: "star-face", w: 130, h: 130 },
  { name: "sparkle", w: 90, h: 90 },
  { name: "gold-heart", w: 100, h: 100 },
  { name: "doodle-heart", w: 120, h: 120 },
  { name: "plane", w: 130, h: 130 },
  { name: "ticket", w: 200, h: 92 },
  { name: "paperclip", w: 60, h: 100 },
  { name: "pushpin", w: 56, h: 80 },
  { name: "tape", w: 160, h: 51 },
  { name: "flower", w: 130, h: 130 },
  { name: "lips", w: 120, h: 84 },
  { name: "camera", w: 190, h: 138 },
  { name: "dumbbell", w: 150, h: 95 },
  { name: "money", w: 190, h: 95 },
  { name: "house", w: 130, h: 130 },
  { name: "sun", w: 120, h: 120 },
  { name: "moon", w: 110, h: 110 },
  { name: "rainbow", w: 170, h: 100 },
  { name: "coffee", w: 110, h: 110 },
  { name: "check", w: 90, h: 90 },
  { name: "car", w: 220, h: 110 },
  { name: "watch", w: 84, h: 120 },
  { name: "trophy", w: 120, h: 120 },
  { name: "chart-up", w: 150, h: 123 },
  { name: "laptop", w: 180, h: 120 },
  { name: "mountain", w: 170, h: 124 },
  { name: "dumbbell-dark", w: 150, h: 95 },
  { name: "paper-flower", w: 130, h: 130 },
];

export const stickerUrl = (name: string) => `/stickers/${name}.svg`;
