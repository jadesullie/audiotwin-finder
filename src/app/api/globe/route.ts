import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const db = supabaseAdmin();
  const { data } = await db
    .from("entries")
    .select("slug, your_city, your_lat, your_lng, twin_city, twin_lat, twin_lng")
    .eq("verified", true)
    .limit(5000);
  return NextResponse.json({
    pins: (data || []).filter((e) => e.your_lat && e.twin_lat).map((e) => ({
      slug: e.slug,
      you: { city: e.your_city, lat: e.your_lat, lng: e.your_lng },
      twin: { city: e.twin_city, lat: e.twin_lat, lng: e.twin_lng },
    })),
    total: data?.length || 0,
  });
}
