import { ImapFlow } from "imapflow";


type Item = { founderId: string; subject: string; email: string | null; since: number };

// Read-only check of your inbox for replies. Uses the same Gmail App Password as sending. No OAuth, no API key.
// It only reads sender, subject and date. A reply counts if the subject starts with "Re:" and it comes from the founder's
// address, or from your own address (so you can test by replying to your own [TEST] email).
export async function POST(req: Request) {
  const { items } = (await req.json()) as { items: Item[] };
  const { SMTP_USER, SMTP_PASS } = process.env;
  if (!SMTP_USER || !SMTP_PASS) return Response.json({ ok: false, error: "Add SMTP_USER and SMTP_PASS to .env.local and restart." }, { status: 500 });

  const client = new ImapFlow({ host: process.env.IMAP_HOST ?? "imap.gmail.com", port: 993, secure: true, auth: { user: SMTP_USER, pass: SMTP_PASS }, logger: false });
  const found: { founderId: string; at: number }[] = [];
  try {
    await client.connect();
    const lock = await client.getMailboxLock("INBOX", { readOnly: true });
    try {
      for (const it of items) {
        const base = it.subject.replace(/^\[TEST\]\s*/i, "").replace(/^Re:\s*/i, "").trim();
        if (!base) continue;
        const uids = await client.search({ since: new Date(it.since - 86400000), subject: base }, { uid: true });
        if (!Array.isArray(uids) || !uids.length) continue;
        for await (const msg of client.fetch(uids, { envelope: true }, { uid: true })) {
          const env = msg.envelope;
          if (!env) continue;
          const from = (env.from?.[0]?.address ?? "").toLowerCase();
          const at = env.date ? new Date(env.date).getTime() : 0;
          const isReply = /^re:/i.test((env.subject ?? "").trim());
          const fromFounder = !!it.email && from === it.email.toLowerCase();
          const fromMe = from === SMTP_USER.toLowerCase();
          if (isReply && at > it.since && (fromFounder || fromMe)) found.push({ founderId: it.founderId, at });
        }
      }
    } finally { lock.release(); }
    await client.logout();
    return Response.json({ ok: true, found });
  } catch (e) {
    return Response.json({ ok: false, error: e instanceof Error ? `Could not read your inbox: ${e.message}. Check the App Password, and that IMAP is enabled in Gmail settings.` : "Could not read your inbox." }, { status: 500 });
  }
}