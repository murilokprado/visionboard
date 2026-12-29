import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";
import { parseEvent } from "@/lib/events";

/**
 * Anonymous usage counter: increments totals like "download" or "template:woman".
 * Stores no IPs, photos, text or identifiers.
 *
 * Responses: 204 counted (x-counter: not-configured when no store) · 500 store error ·
 * 400/403/413/415/429 rejected input.
 */

const MAX_BODY = 1024;
const DAY_TTL = 400 * 24 * 60 * 60;

const url = process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL;
const token = process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN;
const redis = url && token ? new Redis({ url, token }) : null;
const limiter = redis
  ? new Ratelimit({ redis, limiter: Ratelimit.slidingWindow(30, "1 m"), prefix: "vb:rl", ephemeralCache: new Map() })
  : null;

const reply = (status: number, counter?: string) =>
  new Response(null, { status, headers: { "Cache-Control": "no-store", ...(counter ? { "x-counter": counter } : {}) } });

/** Hosts this site is served from (request host plus Vercel's own domains). */
function allowedHosts(request: Request): Set<string> {
  const hosts = new Set<string>();
  for (const h of [
    request.headers.get("x-forwarded-host"),
    request.headers.get("host"),
    process.env.VERCEL_PROJECT_PRODUCTION_URL,
    process.env.VERCEL_BRANCH_URL,
    process.env.VERCEL_URL,
  ]) {
    if (h) hosts.add(h.split(",")[0].trim().toLowerCase());
  }
  return hosts;
}

function originHost(request: Request): string | null {
  const origin = request.headers.get("origin");
  if (!origin) return null;
  try {
    return new URL(origin).host.toLowerCase();
  } catch {
    return null;
  }
}

async function clientKey(request: Request): Promise<string> {
  const ip = request.headers.get("x-real-ip") ?? request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`vb-rl:${ip}`));
  return Buffer.from(digest).toString("base64url").slice(0, 22);
}

/** Health check: whether the counter's store is configured. No secrets, no counts. */
export function GET() {
  return Response.json({ store: redis ? "connected" : "missing" }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: Request) {
  const from = originHost(request);
  const hosts = allowedHosts(request);
  if (!from || !hosts.has(from)) {
    console.warn("[event] origin mismatch:", from ?? "(none)", "not in", [...hosts].join(" "));
    return reply(403);
  }
  const type = request.headers.get("content-type") ?? "";
  if (!type.startsWith("application/json") && !type.startsWith("text/plain")) return reply(415);
  if (Number(request.headers.get("content-length") ?? 0) > MAX_BODY) return reply(413);

  const text = await request.text();
  if (text.length > MAX_BODY) return reply(413);
  let fields: string[] | null = null;
  try {
    fields = parseEvent(JSON.parse(text));
  } catch {
    fields = null;
  }
  if (!fields) return reply(400);
  if (!redis || !limiter) return reply(204, "not-configured");

  try {
    const { success } = await limiter.limit(await clientKey(request));
    if (!success) return reply(429);
    const day = `vb:day:${new Date().toISOString().slice(0, 10)}`;
    await Promise.all(fields.flatMap((f) => [redis.hincrby("vb:total", f, 1), redis.hincrby(day, f, 1)]));
    await redis.expire(day, DAY_TTL);
  } catch (err) {
    const e = err instanceof Error ? err : new Error(String(err));
    console.error("[event] store error:", e.name, e.message.slice(0, 200));
    return reply(500, "store-error");
  }
  return reply(204);
}
