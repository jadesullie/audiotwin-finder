import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";
import { runMatcher } from "@/lib/matcher";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  const token = req.nextUrl.searchParams.get("token");
  if (!token) return NextResponse.redirect(new URL("/?verify=missing", req.url));
  const db = supabaseAdmin();
  const { data: entry, error } = await db
    .from("entries")
    .select("id, email, slug")
    .eq("verify_token", token)
    .maybeSingle();
  if (error || !entry) {
    return NextResponse.redirect(new URL("/?verify=invalid", req.url));
  }
  await db
    .from("entries")
    .update({ verified: true, verified_at: new Date().toISOString(), verify_token: null })
    .eq("id", entry.id);

  // Opportunistically run matcher for this entry
  try {
    await runMatcher(entry.id);
  } catch (e) {
    console.error("matcher error", e);
  }

  return NextResponse.redirect(new URL(`/u/${entry.slug}?verified=1`, req.url));
}
