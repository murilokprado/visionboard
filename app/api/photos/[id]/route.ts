import { errorResponse, fetchPhotoBytes, parseId, requireConfigured } from "@/lib/pexels";

export async function GET(_request: Request, ctx: RouteContext<"/api/photos/[id]">) {
  try {
    const id = parseId((await ctx.params).id);
    requireConfigured();
    const { bytes, type } = await fetchPhotoBytes(id);
    return new Response(bytes as BodyInit, {
      headers: {
        "Content-Type": type,
        "Content-Length": String(bytes.byteLength),
        "Cache-Control": "public, max-age=86400, s-maxage=604800, immutable",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (e) {
    return errorResponse(e);
  }
}
