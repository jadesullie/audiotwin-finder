import { supabaseAdmin } from "@/lib/supabase";
import { sendMatch } from "@/lib/email";

/**
 * Find reciprocal matches.
 * Reciprocal: entryA.match_code == entryB.reverse_match_code AND vice versa.
 * If only one direction is given (entryId), restrict to that entry's pairs.
 */
export async function runMatcher(onlyEntryId?: string): Promise<{ created: number; notified: number }> {
  const db = supabaseAdmin();
  let created = 0;
  let notified = 0;

  // Fetch verified candidates
  const { data: entries, error } = await db
    .from("entries")
    .select("id, email, slug, match_code, reverse_match_code, twin_city, your_city")
    .eq("verified", true);
  if (error) throw error;
  if (!entries) return { created, notified };

  const byRev = new Map<string, typeof entries>();
  for (const e of entries) {
    const arr = byRev.get(e.reverse_match_code) || [];
    arr.push(e);
    byRev.set(e.reverse_match_code, arr);
  }

  const toCheck = onlyEntryId ? entries.filter((e) => e.id === onlyEntryId) : entries;

  for (const a of toCheck) {
    const candidates = byRev.get(a.match_code) || [];
    for (const b of candidates) {
      if (a.id === b.id) continue;
      // Also require that b's match_code equals a's reverse_match_code (full symmetry)
      if (b.match_code !== a.reverse_match_code) continue;

      // Deterministic pair ordering
      const [e1, e2] = [a.id, b.id].sort();
      const { data: existing } = await db
        .from("matches")
        .select("id, notified_at")
        .eq("entry_a", e1)
        .eq("entry_b", e2)
        .maybeSingle();

      let matchRow = existing;
      if (!existing) {
        const { data: inserted, error: insErr } = await db
          .from("matches")
          .insert({ entry_a: e1, entry_b: e2 })
          .select()
          .single();
        if (insErr) {
          console.error("match insert err", insErr);
          continue;
        }
        matchRow = inserted as any;
        created++;
      }

      if (matchRow && !matchRow.notified_at) {
        try {
          await sendMatch(a.email, b.slug, b.twin_city);
          await sendMatch(b.email, a.slug, a.twin_city);
          await db.from("matches").update({ notified_at: new Date().toISOString() }).eq("id", matchRow.id);
          notified++;
        } catch (err) {
          console.error("notify err", err);
        }
      }
    }
  }

  return { created, notified };
}
