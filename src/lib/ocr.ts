import { GoogleGenerativeAI } from "@google/generative-ai";

const apiKey = process.env.GEMINI_API_KEY!;
const client = apiKey ? new GoogleGenerativeAI(apiKey) : null;

export type Extracted = {
  your_city?: string;
  your_age?: number;
  your_sign?: string;
  your_listening_time?: string;
  your_join_month?: string;

  twin_city?: string;
  twin_age?: number;
  twin_sign?: string;
  twin_listening_time?: string;
  twin_join_month?: string;

  shared_song?: string;
  shared_artist?: string;
  shared_genre?: string;
  twin_library_pick?: string;
  twin_library_artist?: string;
  warnings?: string[];
};

const SCHEMA_PROMPT = `You are extracting fields from Spotify Wrapped "Audio Twin" screenshots.
There may be 1–4 images. They can be in any order. Ignore status bar text (time, battery, icons).

Extract and return STRICT JSON with these keys (any of them may be missing — omit if unknown, do not guess):
{
  "twin_city": "e.g. Birmingham, England — the city the audio twin is close to",
  "twin_age": number,
  "twin_sign": "star sign (e.g. Gemini)",
  "twin_listening_time": "Morning | Afternoon | Evening | Night",
  "twin_join_month": "e.g. January 2022",
  "shared_song": "the song both played many times (if shown in 'How you're connected')",
  "shared_artist": "the artist of shared_song",
  "shared_genre": "a top genre they share (e.g. Pop Rap)",
  "twin_library_pick": "the song title in 'From your twin's library'",
  "twin_library_artist": "the artist of twin_library_pick"
}

If a value is a stylized font that could be mis-OCR'd (like "estella//"), normalize casing but keep punctuation.
Return ONLY the JSON object, no markdown, no commentary.`;

export async function ocrImages(imagesBase64: { mimeType: string; data: string }[]): Promise<Extracted> {
  if (!client) {
    return { warnings: ["GEMINI_API_KEY not set — OCR disabled"] };
  }
  const model = client.getGenerativeModel({
    model: "gemini-2.5-flash",
    generationConfig: { responseMimeType: "application/json", temperature: 0.1 },
  });
  const parts: any[] = [{ text: SCHEMA_PROMPT }];
  for (const img of imagesBase64) {
    parts.push({ inlineData: { mimeType: img.mimeType, data: img.data } });
  }
  const res = await model.generateContent({ contents: [{ role: "user", parts }] });
  const text = res.response.text();
  try {
    const parsed = JSON.parse(text);
    return parsed as Extracted;
  } catch {
    // Attempt to salvage json
    const m = text.match(/\{[\s\S]*\}/);
    if (m) return JSON.parse(m[0]) as Extracted;
    return { warnings: ["Could not parse OCR output"] };
  }
}
