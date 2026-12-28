import { uid, type Upload } from "./types";

const MAX_SIDE = 1600;
/** Upload limits keep a huge or hostile file from freezing the tab or filling storage. */
export const MAX_FILE_BYTES = 15 * 1024 * 1024;
export const MAX_FILES_PER_BATCH = 30;
const MAX_PIXELS = 50_000_000;
const ALLOWED_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/avif",
  "image/heic",
  "image/heif",
]);

export function isAllowedImage(file: File): boolean {
  return ALLOWED_TYPES.has(file.type) && file.size > 0 && file.size <= MAX_FILE_BYTES;
}

/**
 * Read an image file, downscale it, and return it as a JPEG/PNG data URL.
 * Re-encoding through a canvas also drops all metadata (EXIF, GPS location, camera info),
 * and SVG is not accepted, so no script-capable content ever enters the board.
 */
export async function fileToUpload(file: File): Promise<Upload | null> {
  if (!isAllowedImage(file)) return null;
  const url = URL.createObjectURL(file);
  try {
    const img = await loadImage(url);
    if (!img.naturalWidth || !img.naturalHeight || img.naturalWidth * img.naturalHeight > MAX_PIXELS) return null;
    const k = Math.min(1, MAX_SIDE / Math.max(img.naturalWidth, img.naturalHeight));
    const w = Math.round(img.naturalWidth * k);
    const h = Math.round(img.naturalHeight * k);
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    ctx.drawImage(img, 0, 0, w, h);
    const keepAlpha = file.type === "image/png" || file.type === "image/webp" || file.type === "image/gif";
    const src = keepAlpha ? canvas.toDataURL("image/png") : canvas.toDataURL("image/jpeg", 0.88);
    return { id: uid(), src, w, h };
  } catch {
    return null;
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new window.Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

export async function filesToUploads(files: FileList | File[]): Promise<Upload[]> {
  const list = Array.from(files).filter(isAllowedImage).slice(0, MAX_FILES_PER_BATCH);
  const results = await Promise.all(list.map(fileToUpload));
  return results.filter((r): r is Upload => r !== null);
}

export function pickImageFiles(multiple = true): Promise<File[]> {
  return new Promise((resolve) => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = Array.from(ALLOWED_TYPES).join(",");
    input.multiple = multiple;
    input.onchange = () => resolve(input.files ? Array.from(input.files) : []);
    input.click();
  });
}
