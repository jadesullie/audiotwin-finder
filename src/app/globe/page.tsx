import GlobeClient from "./globe-client";

export const dynamic = "force-dynamic";

export default function GlobePage() {
  return (
    <div className="pt-6">
      <h1 className="text-3xl font-bold">The twin globe</h1>
      <p className="mt-2 text-ink/70">Every verified entry. Each thread is a twin pair — you ↔ them.</p>
      <div className="mt-6 overflow-hidden rounded-2xl border border-white/10">
        <GlobeClient />
      </div>
      <p className="mt-3 text-xs text-ink/50">
        Globe uses Mapbox (if token present), falls back to a built-in 2D map otherwise.
      </p>
    </div>
  );
}
