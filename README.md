# audiotwin — find your Spotify Wrapped 2026 twin, for real

Spotify Wrapped 2026 told you that you have an audio twin in Birmingham/Seoul/Chicago. This site lets people with matching twin cards find each other.

**Live:** https://audiotwin-finder.vercel.app
**Status:** MVP (shipped overnight Dec 3→4 2026)

## How it works

1. User uploads the 4 Wrapped twin screenshots (or types the fields).
2. Gemini 2.5 Flash OCRs them into structured fields.
3. User confirms fields on screen before saving.
4. We compute a **match code** — a SHA256 hash of their normalized tuple (your city/age/sign + twin city/age/sign + shared song). No raw PII is indexed for matching.
5. User verifies email via Resend magic link.
6. If another verified entry has a mirror-image tuple (their `your_*` == our `twin_*` and vice-versa), the hashes collide → both get an email.
7. Nightly matcher cron re-runs in case we miss any.
8. Globe (`/globe`) shows all verified twin pairs as lime→pink threads across a Mapbox globe.
9. Public shareable profile at `/u/<slug>` with OpenGraph tags for IG/X virality.

## Tech

- Next.js 14 (App Router), TypeScript, Tailwind
- Supabase (Postgres + RLS)
- Gemini 2.5 Flash for OCR (vision)
- Resend for transactional email (stub-safe if no key)
- Mapbox GL JS for globe (SVG fallback if no token)
- Vercel (deploy + cron)

## Local dev

```bash
cp .env.example .env.local   # fill in values
npm install
npm run dev
```

Apply schema: `supabase/schema.sql` via the Supabase SQL editor.

## Env vars

See `.env.example`. Required for a real deploy:
- `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`
- `GEMINI_API_KEY`
- `NEXT_PUBLIC_APP_URL` (base URL for email links + OG tags)
- `CRON_SECRET` (for /api/cron/match auth; Vercel cron bypasses via `x-vercel-cron` header)

Optional (degrades gracefully):
- `RESEND_API_KEY` + `RESEND_FROM` — without these, verification links are returned in the submit API response (dev mode).
- `NEXT_PUBLIC_MAPBOX_TOKEN` — without this, globe uses flat SVG fallback.

## What's shipped

- ✅ Landing page + FAQ + Privacy
- ✅ Upload flow: screenshots → Gemini OCR → confirm form
- ✅ Email verification via Resend (stub mode works without key)
- ✅ SHA256 match-code hashing (minimal PII in match index)
- ✅ Reciprocal matcher + email notifications on hit (runs on verify + every 4h cron)
- ✅ Public profile pages `/u/<slug>` with OG tags
- ✅ Mapbox globe with SVG fallback
- ✅ Share CTAs
- ✅ Ads-placeholder layout (no live code)
- ✅ "Fan-made, not affiliated with Spotify" footer
- ✅ Vercel cron `/api/cron/match` every 4 hours
- ✅ One-entry-per-email DB constraint + email re-verify on edit

## What's stubbed / TODO

- Resend (no API key yet — verification links returned in API response as fallback)
- Mapbox (no token yet — SVG globe works as fallback)
- Custom domain (see `DOMAIN-TODO.md`)
- AdSense activation (placeholders in place)
- Rate limiting per IP (basic schema in place, enforcement TBD)
- Partial-match discovery ("3 people's twins live in your city")
- Twin squad / friend invite

## Legal

Fan-made, not affiliated with Spotify. Data policy: see `/privacy` on the live site.
