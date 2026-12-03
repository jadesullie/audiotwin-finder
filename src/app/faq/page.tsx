const qs = [
  {
    q: "Is this affiliated with Spotify?",
    a: "No. This is a fan-made project. We have no access to Spotify's data. You upload what Wrapped already showed you.",
  },
  {
    q: "What do you actually store?",
    a: "Your email (hashed for match code + raw for notification), a display-only city, and a cryptographic hash we use for matching. We do NOT store your age or star sign in plaintext in the matchable index — only in the hash.",
  },
  {
    q: "Will you email me promo or sell my data?",
    a: "Never. The only email you'll get is the single one when a reciprocal twin is found. You can delete your entry any time.",
  },
  {
    q: "What's a 'match'?",
    a: "If you say your twin is in Birmingham, aged 28, Gemini, shared song X — AND someone in Birmingham aged 28 Gemini has you listed as THEIR twin with the same song — the hashes collide and we ping you both.",
  },
  {
    q: "Why screenshots?",
    a: "No Spotify API would give us Wrapped data. The 4 screenshots are the only way. Our OCR extracts just the fields we need, and you confirm them before we save anything.",
  },
  {
    q: "Is it safe / dating-appy?",
    a: "No profile pics. No DMs on the platform. When a match happens we email both sides — it's up to you whether to say hello.",
  },
  {
    q: "How do you handle catfishing?",
    a: "The payoff of faking a twin is low vs. the effort. We also require email verification and one entry per email.",
  },
  {
    q: "Who built this?",
    a: "A fan, overnight, during the Wrapped 2026 window. If you want to help or spot a bug: open an issue on GitHub.",
  },
];

export default function FAQ() {
  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="pt-6 text-3xl font-bold">FAQ</h1>
      <div className="mt-6 space-y-3">
        {qs.map((item) => (
          <details key={item.q} className="card group" open>
            <summary className="cursor-pointer list-none font-semibold text-ink">
              {item.q}
            </summary>
            <p className="mt-2 text-ink/70">{item.a}</p>
          </details>
        ))}
      </div>
    </div>
  );
}
