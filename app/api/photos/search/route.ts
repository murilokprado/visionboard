import type { NextRequest } from "next/server";
import { errorResponse, parsePage, parseQuery, requireConfigured, searchPhotos } from "@/lib/pexels";

export async function GET(request: NextRequest) {
  try {
    const sp = request.nextUrl.searchParams;
    const q = parseQuery(sp.get("q"));
    const page = parsePage(sp.get("page"));
    requireConfigured();
    const locale = sp.get("lang") === "en" ? "en-US" : "pt-BR";
    const data = await searchPhotos(q, page, locale);
    return Response.json(data, {
      headers: { "Cache-Control": "public, max-age=300, s-maxage=3600, stale-while-revalidate=86400" },
    });
  } catch (e) {
    return errorResponse(e);
  }
}
