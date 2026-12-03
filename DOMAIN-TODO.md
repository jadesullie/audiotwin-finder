# Domain TODO (Kiaan — morning)

Current live site: **https://audiotwin-finder.vercel.app** (Vercel auto-domain)

## Recommended domain
Pick one of (all confirmed available as of Dec 3, 2026):

| Domain | Price | Vibe |
|---|---|---|
| **`twinaudio.app`** ⭐ my pick | ~$18/yr | short, pairs with "audiotwin" brand already in the site |
| `wrappedtwin.app` | ~$18/yr | leans into Wrapped |
| `meettwin.app` | ~$18/yr | action-y, inviting |
| `audiotwin.fm` | ~$30/yr | music TLD, evocative |
| `twinwrapped.com` | ~$12/yr | cheaper, less sharp |
| `parallellistener.com` | ~$12/yr | poetic, less brandable |

> ⚠️ **Do NOT** use `audiotwin.app` — there is already a live competitor at that exact domain (see SESSION-STATE for context).

## To wire up a domain

1. Buy on Porkbun or Namecheap (either has API if you want to automate).
2. In Vercel: **Project → Settings → Domains → Add** → enter the domain. Follow the instructions (usually A `76.76.21.21` + CNAME `cname.vercel-dns.com`).
3. Update env var `NEXT_PUBLIC_APP_URL` in Vercel to the new URL (3 scopes: prod, preview, dev).
4. Redeploy (it will re-render OpenGraph + email links with new URL).

## Also pending (not blocking launch)
- [ ] Resend API key → add `RESEND_API_KEY` + `RESEND_FROM` env vars (currently stub-mode: verification links are returned in the API response so the flow still works for Kiaan to test; without Resend, real users won't get emails).
- [ ] Mapbox token → add `NEXT_PUBLIC_MAPBOX_TOKEN` env var (globe currently falls back to a flat SVG map — functional, just less wow).
- [ ] AdSense account → when ready, wire ad slots in `src/app/layout.tsx` (grep `data-ad-slot` for placeholders).
- [ ] Transfer repo to `kiaanpillay` namespace (currently under `jadesullie` — repo is public, Kiaan can fork or I can transfer on request).
