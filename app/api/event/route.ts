import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";
import { parseEvent } from "@/lib/events";

/**
 * Anonymous usage counter: increments totals like "download" or "template:woman".
 * Stores no IPs, photos, text or identifiers. No-op until Upstash Redis is connected.
 */

const MAX_BODY = 1024;
const DAY_TTL = 400 * 24 * 60 * 60;

const url = process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL;
const token = process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN;
const redis = url && token ? new Redis({ url, token }) : null;
const limiter = redis
  ? new Ratelimit({ redis, limiter: Ratelimit.slidingWindow(30, "1 m"), prefix: "vb:rl", ephemeralCache: new Map() })
  : null;

const reply = (status: number) => new Response(null, { status, headers: { "Cache-Control": "no-store" } });

function sameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (!origin || !host) return false;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

async function clientKey(request: Request): Promise<string> {
  const ip = request.headers.get("x-real-ip") ?? request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`vb-rl:${ip}`));
  return Buffer.from(digest).toString("base64url").slice(0, 22);
}

export async function POST(request: Request) {
  if (!sameOrigin(request)) return reply(403);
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
  if (!redis || !limiter) return reply(204);

  try {
    const { success } = await limiter.limit(await clientKey(request));
    if (!success) return reply(429);
    const day = `vb:day:${new Date().toISOString().slice(0, 10)}`;
    const tx = redis.multi();
    for (const f of fields) {
      tx.hincrby("vb:total", f, 1);
      tx.hincrby(day, f, 1);
    }
    tx.expire(day, DAY_TTL);
    await tx.exec();
  } catch {
    // counting is best-effort; never surface storage errors to visitors
  }
  return reply(204);
}
