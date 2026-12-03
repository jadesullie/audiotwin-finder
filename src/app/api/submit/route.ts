import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { supabaseAdmin } from "@/lib/supabase";
import { matchCode, reverseMatchCode, makeSlug, makeToken } from "@/lib/match";
import { geocodeCity } from "@/lib/geocode";
import { sendVerify } from "@/lib/email";

export const runtime = "nodejs";

const Body = z.object({
  email: z.string().email(),
  your_city: z.string().min(1),
  your_age: z.number().int().min(10).max(100).optional(),
  your_sign: z.string().optional(),
  your_listening_time: z.string().optional(),
  your_join_month: z.string().optional(),
  twin_city: z.string().min(1),
  twin_age: z.number().int().min(10).max(100).optional(),
  twin_sign: z.string().optional(),
  twin_listening_time: z.string().optional(),
  twin_join_month: z.string().optional(),
  shared_song: z.string().optional(),
  shared_artist: z.string().optional(),
  shared_genre: z.string().optional(),
  twin_library_pick: z.string().optional(),
  twin_library_artist: z.string().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const raw = await req.json();
    const data = Body.parse(raw);
    const db = supabaseAdmin();

    // Check if already exists
    const { data: existing } = await db
      .from("entries")
      .select("id, verified, slug")
      .eq("email", data.email.toLowerCase())
      .maybeSingle();

    const mc = matchCode(data);
    const rmc = reverseMatchCode(data);

    // Geocode (best-effort)
    const [yl, tl] = await Promise.all([
      geocodeCity(data.your_city),
      geocodeCity(data.twin_city),
    ]);

    const slug = existing?.slug || makeSlug(data.email);
    const token = makeToken();

    const payload = {
      email: data.email.toLowerCase(),
      slug,
      your_city: data.your_city,
      your_age: data.your_age ?? null,
      your_sign: data.your_sign ?? null,
      your_listening_time: data.your_listening_time ?? null,
      your_join_month: data.your_join_month ?? null,
      your_lat: yl?.[0] ?? null,
      your_lng: yl?.[1] ?? null,
      twin_city: data.twin_city,
      twin_age: data.twin_age ?? null,
      twin_sign: data.twin_sign ?? null,
      twin_listening_time: data.twin_listening_time ?? null,
      twin_join_month: data.twin_join_month ?? null,
      twin_lat: tl?.[0] ?? null,
      twin_lng: tl?.[1] ?? null,
      shared_song: data.shared_song ?? null,
      shared_artist: data.shared_artist ?? null,
      shared_genre: data.shared_genre ?? null,
      twin_library_pick: data.twin_library_pick ?? null,
      twin_library_artist: data.twin_library_artist ?? null,
      match_code: mc,
      reverse_match_code: rmc,
      verify_token: token,
      verify_sent_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    let entry;
    if (existing) {
      // Allow re-submission to re-verify + update; must re-verify via email.
      const { data: up, error } = await db
        .from("entries")
        .update({ ...payload, verified: false, verified_at: null })
        .eq("id", existing.id)
        .select()
        .single();
      if (error) throw error;
      entry = up;
    } else {
      const { data: ins, error } = await db
        .from("entries")
        .insert(payload)
        .select()
        .single();
      if (error) throw error;
      entry = ins;
    }

    const emailOut = await sendVerify(data.email, token);
    return NextResponse.json({
      ok: true,
      slug,
      verifyLink: emailOut.stub ? emailOut.link : null,
    });
  } catch (e: any) {
    return NextResponse.json({ error: e.message || "submit failed" }, { status: 400 });
  }
}
