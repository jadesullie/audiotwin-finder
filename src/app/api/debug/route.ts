import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const db = supabaseAdmin();
  const r1 = await db.from("entries").select("*", { count: "exact", head: true });
  const r2 = await db.from("entries").select("slug, verified, your_lat, twin_lat").limit(10);
  return NextResponse.json({
    envOk: {
      hasUrl: !!process.env.NEXT_PUBLIC_SUPABASE_URL,
      hasService: !!process.env.SUPABASE_SERVICE_ROLE_KEY,
    },
    countResp: { count: r1.count, error: r1.error?.message, status: r1.status },
    selectResp: { data: r2.data, error: r2.error?.message, status: r2.status },
  });
}
