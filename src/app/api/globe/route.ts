import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const db = supabaseAdmin();
  const { data, error, count } = await db
    .from("entries")
    .select("slug, your_city, your_lat, your_lng, twin_city, twin_lat, twin_lng", { count: "exact" })
    .eq("verified", true)
    .limit(5000);
  const url = new URL(req.url);
  const debug = url.searchParams.get("debug");
  const pins = (data || [])
    .filter((e) => e.your_lat !== null && e.twin_lat !== null)
    .map((e) => ({
      slug: e.slug,
      you: { city: e.your_city, lat: e.your_lat, lng: e.your_lng },
      twin: { city: e.twin_city, lat: e.twin_lat, lng: e.twin_lng },
    }));
  return NextResponse.json(
    debug
      ? { pins, total: count ?? 0, rawCount: data?.length ?? 0, error: error?.message, data }
      : { pins, total: count ?? 0 }
  );
}
