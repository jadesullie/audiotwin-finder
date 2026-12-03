import { Resend } from "resend";

const apiKey = process.env.RESEND_API_KEY;
const from = process.env.RESEND_FROM || "Audio Twin <onboarding@resend.dev>";
const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

const resend = apiKey ? new Resend(apiKey) : null;

export async function sendVerify(email: string, token: string) {
  const link = `${appUrl}/api/verify?token=${encodeURIComponent(token)}`;
  const subject = "Confirm your Audio Twin entry";
  const html = `
    <div style="font-family:ui-sans-serif,system-ui,sans-serif;max-width:520px;margin:0 auto;padding:24px;background:#0a0a0a;color:#ededed">
      <h2 style="color:#c6ff5a">You're almost in the twin registry.</h2>
      <p>Click the button below to confirm your email and enter the search. You'll only hear from us if we find your audio twin — no promo, ever.</p>
      <p><a href="${link}" style="display:inline-block;background:#c6ff5a;color:#000;padding:12px 20px;border-radius:999px;font-weight:600;text-decoration:none">Confirm my entry</a></p>
      <p style="color:#9aa">Or paste this link: ${link}</p>
      <hr style="border-color:#222">
      <p style="color:#777;font-size:12px">Fan-made, not affiliated with Spotify.</p>
    </div>`;
  if (!resend) {
    console.log("[email stub] would send verify to", email, "link:", link);
    return { stub: true, link };
  }
  await resend.emails.send({ from, to: email, subject, html });
  return { stub: false, link };
}

export async function sendMatch(email: string, twinSlug: string, twinCity?: string | null) {
  const link = `${appUrl}/u/${twinSlug}`;
  const subject = "🎧 Your audio twin was found";
  const where = twinCity ? ` (listening from ${twinCity})` : "";
  const html = `
    <div style="font-family:ui-sans-serif,system-ui,sans-serif;max-width:520px;margin:0 auto;padding:24px;background:#0a0a0a;color:#ededed">
      <h2 style="color:#c6ff5a">We found your twin${where}.</h2>
      <p>Someone else uploaded a mirror-image Wrapped twin card. Yours matches theirs.</p>
      <p><a href="${link}" style="display:inline-block;background:#c6ff5a;color:#000;padding:12px 20px;border-radius:999px;font-weight:600;text-decoration:none">See your twin</a></p>
      <p style="color:#9aa">We've emailed them too. From here, it's up to you.</p>
      <hr style="border-color:#222">
      <p style="color:#777;font-size:12px">Fan-made, not affiliated with Spotify.</p>
    </div>`;
  if (!resend) {
    console.log("[email stub] would send match to", email, "link:", link);
    return { stub: true, link };
  }
  await resend.emails.send({ from, to: email, subject, html });
  return { stub: false, link };
}
