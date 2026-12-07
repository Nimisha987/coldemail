import nodemailer from "nodemailer";

// export const dynamic = "force-dynamic";
const NEED = ["SMTP_HOST", "SMTP_USER", "SMTP_PASS", "TEST_RECIPIENT"] as const;

// GET tells the app which settings are missing (names only, never values).
export async function GET() {
  const missing = NEED.filter((k) => !process.env[k]);
  return Response.json({ configured: missing.length === 0, missing });
}

// Safety: the recipient is ALWAYS TEST_RECIPIENT (you). It never comes from the request.
export async function POST(req: Request) {
  const { subject, body } = await req.json();
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, TEST_RECIPIENT } = process.env;
  const missing = NEED.filter((k) => !process.env[k]);
  if (missing.length) return Response.json({ ok: false, error: `Missing in .env.local: ${missing.join(", ")}. Add them and restart the server.` }, { status: 500 });
  try {
    const t = nodemailer.createTransport({ host: SMTP_HOST, port: Number(SMTP_PORT ?? 587), auth: { user: SMTP_USER, pass: SMTP_PASS } });
    await t.sendMail({ from: SMTP_USER, to: TEST_RECIPIENT, subject: `[TEST] ${subject}`, text: body });
    return Response.json({ ok: true });
  } catch (e) {
    const code = (e as { code?: string }).code;
    const msg = code === "EAUTH" ? "Gmail rejected the login. Use a 16-letter App Password (no spaces), not your normal password."
      : code === "ETIMEDOUT" || code === "ECONNECTION" ? "Could not reach the mail server. Your network may block port 587. Try a mobile hotspot."
      : e instanceof Error ? e.message : "Unknown error";
    return Response.json({ ok: false, error: msg }, { status: 500 });
  }
}