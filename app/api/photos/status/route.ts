import { connection } from "next/server";
import { isConfigured } from "@/lib/pexels";

/** Tells the UI whether photo search is available, without calling Pexels. */
export async function GET() {
  await connection(); // read the env at request time, not at build time
  return Response.json({ enabled: isConfigured() }, { headers: { "Cache-Control": "public, max-age=60, s-maxage=300" } });
}
