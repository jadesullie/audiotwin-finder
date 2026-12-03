import type { Metadata } from "next";
import "./globals.css";
import Link from "next/link";

const appUrl = process.env.NEXT_PUBLIC_APP_URL || "https://audiotwin-finder.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(appUrl),
  title: "Audio Twin Finder — your parallel listener, somewhere",
  description:
    "Spotify Wrapped 2026 told you that you have an audio twin. We help you find them for real. Fan-made, privacy-first.",
  openGraph: {
    title: "Audio Twin Finder",
    description: "Find the actual person behind your Spotify Wrapped audio twin.",
    url: appUrl,
    siteName: "Audio Twin Finder",
    images: ["/og.png"],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Audio Twin Finder",
    description: "Find the actual person behind your Spotify Wrapped audio twin.",
    images: ["/og.png"],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <header className="mx-auto flex max-w-5xl items-center justify-between px-5 py-5">
          <Link href="/" className="flex items-center gap-2">
            <span className="inline-block h-6 w-6 rounded-full bg-accent shadow-glow" />
            <span className="font-semibold tracking-tight">audiotwin</span>
          </Link>
          <nav className="flex items-center gap-4 text-sm text-ink/70">
            <Link href="/globe" className="hover:text-ink">Globe</Link>
            <Link href="/upload" className="hover:text-ink">Find my twin</Link>
            <Link href="/faq" className="hover:text-ink">FAQ</Link>
          </nav>
        </header>

        {/* Top banner ad placeholder (NOT active) */}
        <div className="mx-auto hidden max-w-5xl px-5" aria-hidden="true">
          {/* <div data-ad-slot="top" className="h-20 rounded-xl border border-dashed border-white/10" /> */}
        </div>

        <main className="mx-auto max-w-5xl px-5 pb-20">{children}</main>

        <footer className="mx-auto max-w-5xl px-5 pb-10 pt-6 text-xs text-ink/50">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p>
              Fan-made. Not affiliated with Spotify. We only email you when a
              match is found. Never ads, never promo, never sold.
            </p>
            <div className="flex items-center gap-4">
              <Link href="/privacy" className="hover:text-ink/80">Privacy</Link>
              <Link href="/faq" className="hover:text-ink/80">FAQ</Link>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
