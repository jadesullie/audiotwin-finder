"use client";

import { useState } from "react";
import type { Extracted } from "@/lib/ocr";

const STAR_SIGNS = ["Aries","Taurus","Gemini","Cancer","Leo","Virgo","Libra","Scorpio","Sagittarius","Capricorn","Aquarius","Pisces"];
const TIME = ["Morning","Afternoon","Evening","Night"];

type Draft = Partial<Extracted> & {
  your_city?: string;
  your_age?: number;
  your_sign?: string;
  your_listening_time?: string;
  your_join_month?: string;
};

export default function Upload() {
  const [step, setStep] = useState<"intro"|"ocr"|"confirm"|"email"|"done">("intro");
  const [busy, setBusy] = useState(false);
  const [draft, setDraft] = useState<Draft>({});
  const [files, setFiles] = useState<File[]>([]);
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [verifyLink, setVerifyLink] = useState<string | null>(null);

  async function runOCR() {
    setError(null); setBusy(true);
    try {
      if (files.length === 0) {
        setStep("confirm");
        return;
      }
      const fd = new FormData();
      files.forEach((f) => fd.append("images", f));
      const r = await fetch("/api/ocr", { method: "POST", body: fd });
      if (!r.ok) throw new Error("OCR failed");
      const out = await r.json();
      setDraft((d) => ({ ...d, ...out }));
      setStep("confirm");
    } catch (e: any) {
      setError(e.message || "Something went wrong");
    } finally {
      setBusy(false);
    }
  }

  async function submit() {
    setError(null); setBusy(true);
    try {
      const payload = { email, ...draft };
      const r = await fetch("/api/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || "Submit failed");
      setVerifyLink(j.verifyLink || null);
      setStep("done");
    } catch (e: any) {
      setError(e.message || "Something went wrong");
    } finally {
      setBusy(false);
    }
  }

  function update<K extends keyof Draft>(k: K, v: Draft[K]) {
    setDraft((d) => ({ ...d, [k]: v }));
  }

  return (
    <div className="mx-auto max-w-2xl pt-6">
      <h1 className="text-3xl font-bold">Find your twin</h1>
      <p className="mt-2 text-ink/70">60 seconds. One email. Only pinged if we find a match.</p>

      {step === "intro" && (
        <div className="card mt-6">
          <h3 className="font-semibold">Upload Wrapped screenshots</h3>
          <p className="mt-1 text-sm text-ink/70">
            Drop all 4 Wrapped "Audio Twin" screens here. We'll extract the fields with Gemini and show them to you to confirm. (You can also skip + type them.)
          </p>
          <input
            type="file"
            accept="image/*"
            multiple
            onChange={(e) => setFiles(Array.from(e.target.files || []))}
            className="mt-4 block w-full text-sm file:mr-4 file:rounded-full file:border-0 file:bg-accent file:px-4 file:py-2 file:text-sm file:font-semibold file:text-black"
          />
          {files.length > 0 && (
            <p className="mt-2 text-xs text-ink/60">{files.length} file(s) selected</p>
          )}
          <div className="mt-6 flex gap-3">
            <button onClick={runOCR} disabled={busy} className="btn btn-primary">
              {busy ? "Reading…" : "Extract & continue →"}
            </button>
            <button onClick={() => setStep("confirm")} className="btn btn-ghost">
              Skip, I'll type
            </button>
          </div>
          {error && <p className="mt-3 text-sm text-red-400">{error}</p>}
        </div>
      )}

      {step === "confirm" && (
        <div className="card mt-6 space-y-6">
          <section>
            <h3 className="font-semibold">You</h3>
            <p className="text-xs text-ink/60 mt-1">
              Where you listen from. (Not on the Wrapped slide — but we need it to find your twin.)
            </p>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <Input label="Your city" value={draft.your_city || ""} onChange={(v) => update("your_city", v)} placeholder="Cape Town, South Africa" />
              <Input label="Your age" type="number" value={draft.your_age?.toString() || ""} onChange={(v) => update("your_age", v ? Number(v) : undefined)} placeholder="27" />
              <Select label="Your star sign" value={draft.your_sign || ""} onChange={(v) => update("your_sign", v)} options={STAR_SIGNS} />
              <Select label="You usually listen" value={draft.your_listening_time || ""} onChange={(v) => update("your_listening_time", v)} options={TIME} />
              <Input label="You joined Spotify" value={draft.your_join_month || ""} onChange={(v) => update("your_join_month", v)} placeholder="March 2019" />
            </div>
          </section>

          <section>
            <h3 className="font-semibold">Your twin (from Wrapped)</h3>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <Input label="Twin's city" value={draft.twin_city || ""} onChange={(v) => update("twin_city", v)} placeholder="Birmingham, England" />
              <Input label="Twin's age" type="number" value={draft.twin_age?.toString() || ""} onChange={(v) => update("twin_age", v ? Number(v) : undefined)} placeholder="28" />
              <Select label="Twin's star sign" value={draft.twin_sign || ""} onChange={(v) => update("twin_sign", v)} options={STAR_SIGNS} />
              <Select label="Twin usually listens" value={draft.twin_listening_time || ""} onChange={(v) => update("twin_listening_time", v)} options={TIME} />
              <Input label="Twin joined Spotify" value={draft.twin_join_month || ""} onChange={(v) => update("twin_join_month", v)} placeholder="January 2022" />
            </div>
          </section>

          <section>
            <h3 className="font-semibold">What you share</h3>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <Input label="Shared song" value={draft.shared_song || ""} onChange={(v) => update("shared_song", v)} placeholder="estella//" />
              <Input label="Shared song artist" value={draft.shared_artist || ""} onChange={(v) => update("shared_artist", v)} placeholder="KennyHoopla, Travis Barker" />
              <Input label="Shared genre" value={draft.shared_genre || ""} onChange={(v) => update("shared_genre", v)} placeholder="Pop Rap" />
              <Input label="From twin's library" value={draft.twin_library_pick || ""} onChange={(v) => update("twin_library_pick", v)} placeholder="Ashes" />
              <Input label="Library artist" value={draft.twin_library_artist || ""} onChange={(v) => update("twin_library_artist", v)} placeholder="Stellar" />
            </div>
          </section>

          <div className="flex gap-3 justify-end">
            <button onClick={() => setStep("intro")} className="btn btn-ghost">Back</button>
            <button onClick={() => setStep("email")} className="btn btn-primary">Looks good →</button>
          </div>
        </div>
      )}

      {step === "email" && (
        <div className="card mt-6">
          <h3 className="font-semibold">Your email</h3>
          <p className="mt-1 text-sm text-ink/70">We email you only when a reciprocal twin is found. Never promo. Never sold.</p>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="mt-4 w-full rounded-xl border border-white/10 bg-black/40 px-4 py-3 text-ink outline-none focus:border-accent"
          />
          <div className="mt-5 flex gap-3 justify-end">
            <button onClick={() => setStep("confirm")} className="btn btn-ghost">Back</button>
            <button onClick={submit} disabled={busy || !email} className="btn btn-primary">
              {busy ? "Saving…" : "Enter the registry →"}
            </button>
          </div>
          {error && <p className="mt-3 text-sm text-red-400">{error}</p>}
        </div>
      )}

      {step === "done" && (
        <div className="card mt-6 text-center">
          <h3 className="text-2xl font-semibold text-accent">Check your email</h3>
          <p className="mt-2 text-ink/70">
            We sent a verification link to <strong>{email}</strong>. Once you click it, you're in the twin registry.
          </p>
          {verifyLink && (
            <p className="mt-4 text-xs text-ink/50">
              (Email delivery is in stub mode — direct link: <a className="underline text-accent" href={verifyLink}>{verifyLink}</a>)
            </p>
          )}
          <div className="mt-6">
            <a href="/globe" className="btn btn-ghost">See the globe while you wait</a>
          </div>
        </div>
      )}
    </div>
  );
}

function Input({ label, value, onChange, placeholder, type="text" }:
  { label: string; value: string; onChange: (v: string) => void; placeholder?: string; type?: string }) {
  return (
    <label className="block">
      <span className="text-xs text-ink/60">{label}</span>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="mt-1 w-full rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-sm text-ink outline-none focus:border-accent"
      />
    </label>
  );
}

function Select({ label, value, onChange, options }:
  { label: string; value: string; onChange: (v: string) => void; options: string[] }) {
  return (
    <label className="block">
      <span className="text-xs text-ink/60">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1 w-full rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-sm text-ink outline-none focus:border-accent"
      >
        <option value="">—</option>
        {options.map((o) => <option key={o} value={o}>{o}</option>)}
      </select>
    </label>
  );
}
