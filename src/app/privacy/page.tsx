export default function Privacy() {
  return (
    <div className="mx-auto max-w-3xl pt-6">
      <h1 className="text-3xl font-bold">Privacy</h1>
      <div className="mt-6 space-y-4 text-ink/80">
        <p>Short version: we collect as little as we can, and we never email you unsolicited.</p>
        <h2 className="mt-6 text-lg font-semibold">What we store</h2>
        <ul className="list-inside list-disc space-y-1">
          <li>Your email (so we can tell you if a twin is found).</li>
          <li>Display fields you confirmed: city name, star sign, join month, shared song, twin library pick.</li>
          <li>A SHA-256 match code derived from your + twin tuple + shared song. This is used to find reciprocal pairs.</li>
        </ul>
        <h2 className="mt-6 text-lg font-semibold">What we do not store</h2>
        <ul className="list-inside list-disc space-y-1">
          <li>Your Spotify login or listening history (we have no access to those).</li>
          <li>Precise location — only the city you told us about.</li>
        </ul>
        <h2 className="mt-6 text-lg font-semibold">Deleting your entry</h2>
        <p>Email <a className="text-accent underline" href="mailto:hello@audiotwin-finder.vercel.app">hello@audiotwin-finder.vercel.app</a> and we'll wipe it on request. (A self-serve delete button is coming.)</p>
        <h2 className="mt-6 text-lg font-semibold">Ads</h2>
        <p>The site may show non-personalized display ads on non-match pages. No ads on the moment of reveal.</p>
      </div>
    </div>
  );
}
