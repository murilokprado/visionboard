export type StickerCategory = "classic" | "wellness" | "coquette" | "travel" | "work";

export interface StickerDef {
  name: string;
  w: number;
  h: number;
  category: StickerCategory;
}

/** Trend categories first (2026–27), then the original set. */
export const STICKER_CATEGORIES: StickerCategory[] = ["wellness", "coquette", "travel", "work", "classic"];

/** Display size on the board (board pixels). Files live in /public/stickers/{name}.svg */
export const STICKERS: StickerDef[] = [
  { name: "heart-face", w: 130, h: 130, category: "classic" },
  { name: "smiley", w: 120, h: 120, category: "classic" },
  { name: "star-face", w: 130, h: 130, category: "classic" },
  { name: "sparkle", w: 90, h: 90, category: "classic" },
  { name: "gold-heart", w: 100, h: 100, category: "classic" },
  { name: "doodle-heart", w: 120, h: 120, category: "classic" },
  { name: "plane", w: 130, h: 130, category: "classic" },
  { name: "ticket", w: 200, h: 92, category: "classic" },
  { name: "paperclip", w: 60, h: 100, category: "classic" },
  { name: "pushpin", w: 56, h: 80, category: "classic" },
  { name: "tape", w: 160, h: 51, category: "classic" },
  { name: "flower", w: 130, h: 130, category: "classic" },
  { name: "lips", w: 120, h: 84, category: "classic" },
  { name: "camera", w: 190, h: 138, category: "classic" },
  { name: "dumbbell", w: 150, h: 95, category: "classic" },
  { name: "money", w: 190, h: 95, category: "classic" },
  { name: "house", w: 130, h: 130, category: "classic" },
  { name: "sun", w: 120, h: 120, category: "classic" },
  { name: "moon", w: 110, h: 110, category: "classic" },
  { name: "rainbow", w: 170, h: 100, category: "classic" },
  { name: "coffee", w: 110, h: 110, category: "classic" },
  { name: "check", w: 90, h: 90, category: "classic" },
  { name: "car", w: 220, h: 110, category: "classic" },
  { name: "watch", w: 84, h: 120, category: "classic" },
  { name: "trophy", w: 120, h: 120, category: "classic" },
  { name: "chart-up", w: 150, h: 123, category: "classic" },
  { name: "laptop", w: 180, h: 120, category: "classic" },
  { name: "mountain", w: 170, h: 124, category: "classic" },
  { name: "dumbbell-dark", w: 150, h: 95, category: "classic" },
  { name: "paper-flower", w: 130, h: 130, category: "classic" },
  // 2026–27 trends
  { name: "matcha", w: 130, h: 130, category: "wellness" },
  { name: "pilates-mat", w: 143, h: 98, category: "wellness" },
  { name: "sneaker", w: 136, h: 84, category: "wellness" },
  { name: "water-bottle", w: 65, h: 143, category: "wellness" },
  { name: "sleep-mask", w: 136, h: 78, category: "wellness" },
  { name: "journal", w: 104, h: 130, category: "wellness" },
  { name: "bow", w: 130, h: 110, category: "coquette" },
  { name: "cherries", w: 117, h: 130, category: "coquette" },
  { name: "pearls", w: 130, h: 104, category: "coquette" },
  { name: "disco-ball", w: 130, h: 130, category: "coquette" },
  { name: "evil-eye", w: 130, h: 130, category: "coquette" },
  { name: "butterfly", w: 130, h: 110, category: "coquette" },
  { name: "passport", w: 98, h: 130, category: "travel" },
  { name: "suitcase", w: 130, h: 124, category: "travel" },
  { name: "coconut", w: 124, h: 130, category: "travel" },
  { name: "rings", w: 130, h: 104, category: "travel" },
  { name: "baby-shoes", w: 143, h: 98, category: "travel" },
  { name: "paw", w: 110, h: 110, category: "travel" },
  { name: "grad-cap", w: 136, h: 104, category: "work" },
  { name: "coins", w: 117, h: 117, category: "work" },
  { name: "piggy-bank", w: 136, h: 110, category: "work" },
  { name: "rocket", w: 104, h: 136, category: "work" },
  { name: "calendar", w: 110, h: 117, category: "work" },
  { name: "rosette", w: 98, h: 130, category: "work" },
];

export const stickerUrl = (name: string) => `/stickers/${name}.svg`;
