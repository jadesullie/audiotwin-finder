import { NextRequest, NextResponse } from "next/server";
import { runMatcher } from "@/lib/matcher";

export const runtime = "nodejs";
export const maxDuration = 120;

export async function GET(req: NextRequest) {
  // Vercel cron sends `Authorization: Bearer <CRON_SECRET>` (if configured),
  // but also sends `x-vercel-cron: 1` for scheduled invocations.
  const secret = process.env.CRON_SECRET;
  const auth = req.headers.get("authorization");
  const isVercelCron = req.headers.get("x-vercel-cron") === "1";
  if (secret && !isVercelCron && auth !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const r = await runMatcher();
  return NextResponse.json({ ok: true, ...r });
}
