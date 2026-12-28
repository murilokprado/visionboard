/**
 * Server-only Pexels helpers. Imported only by app/api/photos/* route handlers,
 * so PEXELS_API_KEY never reaches the browser bundle.
 */
import { cacheLife } from "next/cache";

const API = "https://api.pexels.com/v1";
const IMAGE_HOST = "images.pexels.com";
export const PER_PAGE = 24;
export const MAX_PAGE = 10;
export const MAX_IMAGE_BYTES = 8 * 1024 * 1024;

export interface PhotoResult {
  id: number;
  w: number;
  h: number;
  thumb: string;
  alt: string;
  photographer: string;
  photographerUrl: string;
  pexelsUrl: string;
}

export class PexelsError extends Error {
  constructor(public status: 400 | 404 | 502 | 503, code: string) {
    super(code);
  }
}

/** Letters (any language), numbers, spaces, hyphen and apostrophe; 1–60 characters. */
const QUERY_RE = /^[\p{L}\p{N} '\-]{1,60}$/u;

export function parseQuery(raw: string | null): string {
  const q = (raw ?? "").trim().replace(/\s+/g, " ");
  if (!QUERY_RE.test(q)) throw new PexelsError(400, "bad_query");
  return q;
}

export function parsePage(raw: string | null): number {
  if (raw === null) return 1;
  if (!/^\d{1,2}$/.test(raw)) throw new PexelsError(400, "bad_page");
  const n = Number(raw);
  if (n < 1 || n > MAX_PAGE) throw new PexelsError(400, "bad_page");
  return n;
}

export function parseId(raw: string): number {
  if (!/^\d{1,12}$/.test(raw)) throw new PexelsError(400, "bad_id");
  return Number(raw);
}

function apiKey(): string {
  const key = process.env.PEXELS_API_KEY;
  if (!key) throw new PexelsError(503, "not_configured");
  return key;
}

export function isConfigured() {
  return !!process.env.PEXELS_API_KEY;
}

/**
 * Call before any cached helper: errors thrown inside "use cache" functions don't keep
 * their class, so configuration problems must be detected out here.
 */
export function requireConfigured() {
  apiKey();
}

const isHttpsOn = (url: unknown, host: string) => {
  if (typeof url !== "string") return false;
  try {
    const u = new URL(url);
    return u.protocol === "https:" && (u.hostname === host || u.hostname.endsWith("." + host));
  } catch {
    return false;
  }
};

async function pexelsJson(path: string): Promise<unknown> {
  const res = await fetch(`${API}${path}`, {
    headers: { Authorization: apiKey() },
    signal: AbortSignal.timeout(8000),
  }).catch(() => null);
  if (!res) throw new PexelsError(502, "upstream");
  if (res.status === 404) throw new PexelsError(404, "not_found");
  if (!res.ok) throw new PexelsError(502, "upstream");
  return res.json();
}

type RawPhoto = {
  id?: unknown;
  width?: unknown;
  height?: unknown;
  alt?: unknown;
  url?: unknown;
  photographer?: unknown;
  photographer_url?: unknown;
  src?: Record<string, unknown>;
};

/** Keep only the fields the client needs, and only https URLs on pexels.com. */
function toResult(p: RawPhoto): PhotoResult | null {
  if (typeof p.id !== "number" || !p.src) return null;
  const thumb = p.src.medium;
  if (!isHttpsOn(thumb, IMAGE_HOST)) return null;
  return {
    id: p.id,
    w: typeof p.width === "number" ? p.width : 1,
    h: typeof p.height === "number" ? p.height : 1,
    thumb: thumb as string,
    alt: typeof p.alt === "string" ? p.alt.slice(0, 200) : "",
    photographer: typeof p.photographer === "string" ? p.photographer.slice(0, 80) : "Pexels",
    photographerUrl: isHttpsOn(p.photographer_url, "pexels.com") ? (p.photographer_url as string) : "https://www.pexels.com",
    pexelsUrl: isHttpsOn(p.url, "pexels.com") ? (p.url as string) : "https://www.pexels.com",
  };
}

export async function searchPhotos(q: string, page: number, locale: "pt-BR" | "en-US") {
  "use cache";
  cacheLife("hours");
  const params = new URLSearchParams({ query: q, page: String(page), per_page: String(PER_PAGE), locale });
  const data = (await pexelsJson(`/search?${params}`)) as { photos?: RawPhoto[]; total_results?: unknown };
  const photos = (Array.isArray(data.photos) ? data.photos : []).map(toResult).filter((p): p is PhotoResult => !!p);
  const total = typeof data.total_results === "number" ? data.total_results : photos.length;
  return { photos, hasMore: page < MAX_PAGE && page * PER_PAGE < total };
}

async function photoImageUrl(id: number): Promise<string> {
  "use cache";
  cacheLife("days");
  const p = (await pexelsJson(`/photos/${id}`)) as RawPhoto;
  const url = p.src?.large2x ?? p.src?.large;
  if (!isHttpsOn(url, IMAGE_HOST)) throw new PexelsError(502, "upstream");
  return url as string;
}

/** Fetch the photo bytes from images.pexels.com only, capped at MAX_IMAGE_BYTES. */
export async function fetchPhotoBytes(id: number): Promise<{ bytes: Uint8Array; type: string }> {
  const url = await photoImageUrl(id);
  const res = await fetch(url, { redirect: "error", signal: AbortSignal.timeout(15000) }).catch(() => null);
  if (!res?.ok || !res.body) throw new PexelsError(502, "upstream");
  const type = (res.headers.get("content-type") ?? "").split(";")[0].trim();
  if (type !== "image/jpeg" && type !== "image/png") throw new PexelsError(502, "upstream");
  const declared = Number(res.headers.get("content-length") ?? 0);
  if (declared > MAX_IMAGE_BYTES) throw new PexelsError(502, "too_large");

  const reader = res.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > MAX_IMAGE_BYTES) {
      await reader.cancel();
      throw new PexelsError(502, "too_large");
    }
    chunks.push(value);
  }
  const bytes = new Uint8Array(size);
  let offset = 0;
  for (const c of chunks) {
    bytes.set(c, offset);
    offset += c.byteLength;
  }
  return { bytes, type };
}

const KNOWN: Record<string, 400 | 404 | 502 | 503> = {
  bad_query: 400,
  bad_page: 400,
  bad_id: 400,
  not_found: 404,
  too_large: 502,
  upstream: 502,
  not_configured: 503,
};

export function errorResponse(e: unknown) {
  // match by code too, since errors crossing a "use cache" boundary lose their class
  const code = e instanceof Error && Object.hasOwn(KNOWN, e.message) ? e.message : "upstream";
  const status = KNOWN[code];
  // never echo upstream messages or configuration details
  return Response.json({ error: code }, { status, headers: { "Cache-Control": "no-store" } });
}
