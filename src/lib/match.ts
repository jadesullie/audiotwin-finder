import crypto from "crypto";

export type TwinFields = {
  your_city?: string | null;
  your_age?: number | null;
  your_sign?: string | null;
  twin_city?: string | null;
  twin_age?: number | null;
  twin_sign?: string | null;
  shared_song?: string | null;
};

function norm(s?: string | null) {
  return (s || "")
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "")
    .trim();
}

function normCity(s?: string | null) {
  // Keep first clause (before comma) to match "Birmingham, England" vs "Birmingham"
  const first = (s || "").split(",")[0];
  return norm(first);
}

function normSign(s?: string | null) {
  return norm(s);
}

function normAge(a?: number | null) {
  if (!a || isNaN(a)) return "";
  return String(Math.round(a));
}

function normSong(s?: string | null) {
  // Strip punctuation; "estella//" ~ "estella"
  return norm(s).slice(0, 48);
}

/**
 * Compute match code: hash of the "my-side" + "twin-side" tuple + shared song.
 * Reverse code swaps your/twin fields -> matches the perspective of the actual twin.
 */
export function matchCode(f: TwinFields) {
  const key = [
    normCity(f.your_city),
    normAge(f.your_age),
    normSign(f.your_sign),
    normCity(f.twin_city),
    normAge(f.twin_age),
    normSign(f.twin_sign),
    normSong(f.shared_song),
  ].join("|");
  return "mc_" + crypto.createHash("sha256").update(key).digest("hex").slice(0, 32);
}

export function reverseMatchCode(f: TwinFields) {
  return matchCode({
    your_city: f.twin_city,
    your_age: f.twin_age,
    your_sign: f.twin_sign,
    twin_city: f.your_city,
    twin_age: f.your_age,
    twin_sign: f.your_sign,
    shared_song: f.shared_song,
  });
}

export function makeSlug(email: string) {
  const h = crypto.createHash("sha256").update(email.toLowerCase()).digest("hex").slice(0, 8);
  const adjectives = ["sonic", "parallel", "velvet", "aural", "nova", "echo", "neon", "amber", "lofi", "chromatic"];
  const nouns = ["twin", "listener", "orbit", "frequency", "harmonic", "mirror", "cadence", "signal", "chord", "tide"];
  const a = adjectives[parseInt(h.slice(0, 4), 16) % adjectives.length];
  const n = nouns[parseInt(h.slice(4, 8), 16) % nouns.length];
  return `${a}-${n}-${h.slice(0, 4)}`;
}

export function makeToken() {
  return crypto.randomBytes(24).toString("base64url");
}
