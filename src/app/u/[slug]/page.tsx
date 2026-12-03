import { supabaseAdmin } from "@/lib/supabase";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Link from "next/link";

export const dynamic = "force-dynamic";

async function load(slug: string) {
  const db = supabaseAdmin();
  const { data } = await db
    .from("entries")
    .select("slug, your_city, your_age, your_sign, your_listening_time, your_join_month, twin_city, twin_age, twin_sign, twin_listening_time, twin_join_month, shared_song, shared_artist, shared_genre, twin_library_pick, twin_library_artist, verified, created_at")
    .eq("slug", slug)
    .maybeSingle();
  return data;
}

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const e = await load(params.slug);
  if (!e) return { title: "Twin not found" };
  const title = `${e.your_city || "Somewhere"} ↔ ${e.twin_city || "Somewhere"} — Audio Twin`;
  const description = e.shared_song ? `They both play "${e.shared_song}". Parallel lives.` : "A twin on the Audio Twin Finder registry.";
  return {
    title,
    description,
    openGraph: { title, description },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function Profile({ params, searchParams }: { params: { slug: string }, searchParams: { verified?: string } }) {
  const e = await load(params.slug);
  if (!e) return notFound();
  return (
    <div className="mx-auto max-w-2xl pt-6">
      {searchParams.verified && (
        <div className="mb-4 rounded-xl border border-accent/40 bg-accent/10 p-3 text-sm text-accent">
          ✓ You're verified and in the registry. We'll email you when a twin is found.
        </div>
      )}
      <div className="card">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-full bg-accent shadow-glow" />
          <div>
            <div className="text-xs text-ink/60">entry</div>
            <div className="font-semibold">{params.slug}</div>
          </div>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <div>
            <div className="text-xs text-ink/60">You listen from</div>
            <div className="text-xl font-semibold">{e.your_city || "—"}</div>
            <div className="mt-2 text-sm text-ink/70">
              {e.your_sign && <>Sign: <strong>{e.your_sign}</strong> · </>}
              {e.your_age && <>Age: <strong>{e.your_age}</strong></>}
            </div>
            <div className="text-sm text-ink/70">
              {e.your_listening_time && <>Usually: <strong>{e.your_listening_time}</strong> · </>}
              {e.your_join_month && <>Joined: <strong>{e.your_join_month}</strong></>}
            </div>
          </div>
          <div>
            <div className="text-xs text-ink/60">Twin lives in</div>
            <div className="text-xl font-semibold text-accent">{e.twin_city || "—"}</div>
            <div className="mt-2 text-sm text-ink/70">
              {e.twin_sign && <>Sign: <strong>{e.twin_sign}</strong> · </>}
              {e.twin_age && <>Age: <strong>{e.twin_age}</strong></>}
            </div>
            <div className="text-sm text-ink/70">
              {e.twin_listening_time && <>Usually: <strong>{e.twin_listening_time}</strong> · </>}
              {e.twin_join_month && <>Joined: <strong>{e.twin_join_month}</strong></>}
            </div>
          </div>
        </div>

        {e.shared_song && (
          <div className="mt-6 rounded-xl border border-white/10 bg-black/30 p-4">
            <div className="text-xs text-ink/60">Shared song</div>
            <div className="text-lg font-semibold">"{e.shared_song}"</div>
            {e.shared_artist && <div className="text-sm text-ink/70">{e.shared_artist}</div>}
            {e.shared_genre && <div className="mt-1 text-xs text-ink/60">Genre: {e.shared_genre}</div>}
          </div>
        )}

        {e.twin_library_pick && (
          <div className="mt-3 rounded-xl border border-white/10 bg-black/30 p-4">
            <div className="text-xs text-ink/60">From the twin's library</div>
            <div className="text-lg font-semibold">"{e.twin_library_pick}"</div>
            {e.twin_library_artist && <div className="text-sm text-ink/70">{e.twin_library_artist}</div>}
          </div>
        )}

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <Link href="/globe" className="btn btn-ghost">See on globe</Link>
          <ShareButton slug={params.slug} />
        </div>

        <div className="mt-8 rounded-xl border border-dashed border-white/15 bg-white/[0.02] p-4 text-sm">
          <div className="font-semibold">Share this with twin-curious friends.</div>
          <div className="text-ink/70">More people in the registry = more matches. Someone out there has you listed as <em>their</em> twin — help them find this.</div>
        </div>
      </div>
    </div>
  );
}

function ShareButton({ slug }: { slug: string }) {
  const url = `${process.env.NEXT_PUBLIC_APP_URL || "https://audiotwin-finder.vercel.app"}/u/${slug}`;
  const text = encodeURIComponent("Found my audio twin on this fan-made site — upload yours:");
  return (
    <a
      href={`https://twitter.com/intent/tweet?text=${text}&url=${encodeURIComponent(url)}`}
      target="_blank" rel="noreferrer"
      className="btn btn-primary"
    >
      Share on X / IG
    </a>
  );
}
