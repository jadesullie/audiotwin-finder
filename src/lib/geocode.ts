// Lightweight city -> lat/lng using a tiny built-in table + Mapbox Geocoding when token present.

const FALLBACK: Record<string, [number, number]> = {
  "london": [51.5074, -0.1278],
  "birmingham": [52.4862, -1.8904],
  "manchester": [53.4808, -2.2426],
  "new york": [40.7128, -74.006],
  "los angeles": [34.0522, -118.2437],
  "san francisco": [37.7749, -122.4194],
  "chicago": [41.8781, -87.6298],
  "toronto": [43.6532, -79.3832],
  "cape town": [-33.9249, 18.4241],
  "johannesburg": [-26.2041, 28.0473],
  "pretoria": [-25.7479, 28.2293],
  "durban": [-29.8587, 31.0218],
  "berlin": [52.52, 13.405],
  "paris": [48.8566, 2.3522],
  "madrid": [40.4168, -3.7038],
  "barcelona": [41.3851, 2.1734],
  "amsterdam": [52.3676, 4.9041],
  "tokyo": [35.6762, 139.6503],
  "seoul": [37.5665, 126.978],
  "sydney": [-33.8688, 151.2093],
  "melbourne": [-37.8136, 144.9631],
  "mumbai": [19.076, 72.8777],
  "bangalore": [12.9716, 77.5946],
  "sao paulo": [-23.5505, -46.6333],
  "rio de janeiro": [-22.9068, -43.1729],
  "mexico city": [19.4326, -99.1332],
  "buenos aires": [-34.6037, -58.3816],
  "dubai": [25.2048, 55.2708],
  "istanbul": [41.0082, 28.9784],
  "lagos": [6.5244, 3.3792],
  "nairobi": [-1.2921, 36.8219],
  "cairo": [30.0444, 31.2357],
  "stockholm": [59.3293, 18.0686],
  "oslo": [59.9139, 10.7522],
  "copenhagen": [55.6761, 12.5683],
  "dublin": [53.3498, -6.2603],
  "lisbon": [38.7223, -9.1393],
  "vienna": [48.2082, 16.3738],
  "prague": [50.0755, 14.4378],
  "warsaw": [52.2297, 21.0122],
  "singapore": [1.3521, 103.8198],
  "hong kong": [22.3193, 114.1694],
  "bangkok": [13.7563, 100.5018],
  "manila": [14.5995, 120.9842],
  "jakarta": [-6.2088, 106.8456],
};

export async function geocodeCity(city: string): Promise<[number, number] | null> {
  if (!city) return null;
  const first = city.split(",")[0].trim().toLowerCase();
  if (FALLBACK[first]) return FALLBACK[first];

  const token = process.env.NEXT_PUBLIC_MAPBOX_TOKEN;
  if (!token) return null;
  try {
    const url = `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(city)}.json?types=place&limit=1&access_token=${token}`;
    const r = await fetch(url, { next: { revalidate: 86400 } });
    if (!r.ok) return null;
    const j = await r.json();
    const f = j.features?.[0];
    if (!f) return null;
    const [lng, lat] = f.center;
    return [lat, lng];
  } catch {
    return null;
  }
}
