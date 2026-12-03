"use client";

import { useEffect, useRef, useState } from "react";

type Pin = { slug: string; you: { city?: string | null; lat: number; lng: number }; twin: { city?: string | null; lat: number; lng: number } };

export default function GlobeClient() {
  const [pins, setPins] = useState<Pin[] | null>(null);
  const [total, setTotal] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<any>(null);

  useEffect(() => {
    fetch("/api/globe").then((r) => r.json()).then((j) => { setPins(j.pins); setTotal(j.total); });
  }, []);

  useEffect(() => {
    if (!pins || !containerRef.current) return;
    const token = process.env.NEXT_PUBLIC_MAPBOX_TOKEN;
    if (!token) return; // fall back below

    let destroyed = false;
    (async () => {
      const mapboxgl = (await import("mapbox-gl")).default;
      await import("mapbox-gl/dist/mapbox-gl.css" as any).catch(() => {});
      if (destroyed) return;
      (mapboxgl as any).accessToken = token;

      const map = new mapboxgl.Map({
        container: containerRef.current!,
        style: "mapbox://styles/mapbox/dark-v11",
        projection: { name: "globe" } as any,
        center: [0, 20],
        zoom: 1.2,
      });
      mapRef.current = map;

      map.on("style.load", () => {
        (map as any).setFog?.({ color: "#0a0a0a", "horizon-blend": 0.2, "star-intensity": 0.6 });
      });

      map.on("load", () => {
        const features: any[] = [];
        for (const p of pins) {
          features.push({
            type: "Feature",
            geometry: { type: "LineString", coordinates: [[p.you.lng, p.you.lat], [p.twin.lng, p.twin.lat]] },
            properties: { slug: p.slug },
          });
          features.push({
            type: "Feature",
            geometry: { type: "Point", coordinates: [p.you.lng, p.you.lat] },
            properties: { kind: "you", slug: p.slug },
          });
          features.push({
            type: "Feature",
            geometry: { type: "Point", coordinates: [p.twin.lng, p.twin.lat] },
            properties: { kind: "twin", slug: p.slug },
          });
        }
        map.addSource("pairs", { type: "geojson", data: { type: "FeatureCollection", features } } as any);
        map.addLayer({
          id: "pair-lines",
          type: "line",
          source: "pairs",
          filter: ["==", "$type", "LineString"],
          paint: { "line-color": "#c6ff5a", "line-opacity": 0.5, "line-width": 1.2 },
        });
        map.addLayer({
          id: "pair-points",
          type: "circle",
          source: "pairs",
          filter: ["==", "$type", "Point"],
          paint: {
            "circle-color": [
              "match", ["get", "kind"],
              "you", "#c6ff5a",
              "twin", "#ff6ec7",
              "#ffffff",
            ],
            "circle-radius": 4,
            "circle-stroke-color": "#0a0a0a",
            "circle-stroke-width": 1,
          },
        });
      });
    })();

    return () => { destroyed = true; try { mapRef.current?.remove(); } catch {} };
  }, [pins]);

  const token = process.env.NEXT_PUBLIC_MAPBOX_TOKEN;

  return (
    <div className="relative">
      <div ref={containerRef} className="h-[520px] w-full bg-[#0a0a0a]" />
      {!token && pins && (
        <FallbackGlobe pins={pins} />
      )}
      <div className="absolute left-3 top-3 rounded-full border border-white/10 bg-black/60 px-3 py-1 text-xs text-ink/70">
        {total} verified twin pair{total === 1 ? "" : "s"} in the registry
      </div>
    </div>
  );
}

/** SVG "flat globe" fallback when no Mapbox token is set */
function FallbackGlobe({ pins }: { pins: Pin[] }) {
  // equirectangular projection
  const W = 960, H = 480;
  const proj = (lat: number, lng: number): [number, number] => [
    (lng + 180) / 360 * W,
    (90 - lat) / 180 * H,
  ];
  return (
    <div className="absolute inset-0 pointer-events-none">
      <svg viewBox={`0 0 ${W} ${H}`} className="h-full w-full">
        <rect width={W} height={H} fill="#0a0a0a" />
        <g stroke="#1a1a1a" strokeWidth="1">
          {Array.from({ length: 13 }).map((_, i) => (
            <line key={`v${i}`} x1={(i * W) / 12} y1={0} x2={(i * W) / 12} y2={H} />
          ))}
          {Array.from({ length: 7 }).map((_, i) => (
            <line key={`h${i}`} x1={0} y1={(i * H) / 6} x2={W} y2={(i * H) / 6} />
          ))}
        </g>
        {pins.map((p, i) => {
          const [x1, y1] = proj(p.you.lat, p.you.lng);
          const [x2, y2] = proj(p.twin.lat, p.twin.lng);
          return (
            <g key={i}>
              <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#c6ff5a" strokeOpacity={0.5} strokeWidth={1} />
              <circle cx={x1} cy={y1} r={3} fill="#c6ff5a" />
              <circle cx={x2} cy={y2} r={3} fill="#ff6ec7" />
            </g>
          );
        })}
      </svg>
    </div>
  );
}
