import Link from "next/link";

export default function Home() {
  return (
    <div>
      {/* Hero */}
      <section className="pt-10 pb-16 text-center sm:pt-16 sm:pb-24">
        <div className="mx-auto inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-ink/70">
          <span className="h-1.5 w-1.5 rounded-full bg-accent" />
          Fan-made · 2026 Wrapped season
        </div>
        <h1 className="mt-6 text-4xl font-extrabold tracking-tight sm:text-6xl">
          Your <span className="text-accent">audio twin</span> is real.
          <br />
          Find them.
        </h1>
        <p className="mx-auto mt-5 max-w-2xl text-balance text-ink/70 sm:text-lg">
          Spotify Wrapped 2026 told you that you had a sonic twin out there.
          Upload the card. We'll match you with the actual human on the other end.
          Private. One email. Only pinged on a hit.
        </p>
        <div className="mt-8 flex items-center justify-center gap-3">
          <Link href="/upload" className="btn btn-primary">Find my twin →</Link>
          <Link href="/globe" className="btn btn-ghost">See the globe</Link>
        </div>
        <p className="mt-4 text-xs text-ink/40">Takes 60 seconds. No Spotify login.</p>
      </section>

      {/* How it works */}
      <section className="grid gap-5 sm:grid-cols-3">
        <div className="card">
          <div className="text-accent">01</div>
          <h3 className="mt-2 font-semibold">Upload your twin card</h3>
          <p className="mt-1 text-sm text-ink/70">
            Drop the 4 Wrapped screenshots or paste the details. We OCR your twin's city, star sign, age, and the song you both play.
          </p>
        </div>
        <div className="card">
          <div className="text-accent">02</div>
          <h3 className="mt-2 font-semibold">We hash, not store</h3>
          <p className="mt-1 text-sm text-ink/70">
            Your details become a <em>match code</em> — a one-way hash. If another person's twin mirrors yours, the codes collide.
          </p>
        </div>
        <div className="card">
          <div className="text-accent">03</div>
          <h3 className="mt-2 font-semibold">We email you on a hit</h3>
          <p className="mt-1 text-sm text-ink/70">
            That's it. No promo. No reselling. Just: "Your parallel listener was found. Say hi?"
          </p>
        </div>
      </section>

      {/* Mid ad placeholder (NOT active) */}
      <div className="my-16" aria-hidden="true">
        {/* <div data-ad-slot="mid" className="mx-auto h-24 max-w-3xl rounded-xl border border-dashed border-white/10" /> */}
      </div>

      {/* Why */}
      <section className="card">
        <h2 className="text-xl font-semibold">Why this exists</h2>
        <p className="mt-2 text-ink/70">
          Spotify showed you a photo of a person in Birmingham with your same star sign who loves the same unreleased track
          — and then <em>didn't let you say hello</em>. That's rude. This is the correction.
        </p>
      </section>

      {/* CTA */}
      <section className="mt-10 rounded-2xl border border-white/10 bg-gradient-to-br from-accent/20 to-accent2/10 p-8 text-center">
        <h2 className="text-2xl font-bold">Ready to meet your parallel listener?</h2>
        <p className="mt-2 text-ink/70">The more people in the registry, the better the matches.</p>
        <div className="mt-5 flex justify-center">
          <Link href="/upload" className="btn btn-primary">Find my twin →</Link>
        </div>
      </section>
    </div>
  );
}
