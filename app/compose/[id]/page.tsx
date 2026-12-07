"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import Shell from "@/components/Shell";
import Brief from "@/components/Brief";
import Picker from "@/components/Picker";
import { founders, saveFounder } from "@/lib/data";
import { matchOne } from "@/lib/match";
import { buildEmail, type Tone } from "@/lib/emailTemplate";
import { buildFollowUp } from "@/lib/followup";
import { buildReplyBack } from "@/lib/reply";
import { checkEmail } from "@/lib/health";
import { getOutreach, load, save, upsert } from "@/lib/store";
import { OFFERS } from "@/lib/options";
import type { Profile } from "@/lib/extract";

const TONES: [Tone, string][] = [["friendly", "Friendly"], ["formal", "Formal"], ["short", "Short"]];
const csv = (s: string) => s.split(",").map((x) => x.trim()).filter(Boolean);
const lines = (s: string) => s.split("\n").map((x) => x.trim()).filter(Boolean);
type Mode = "new" | "followup" | "reply";

export default function Compose() {
  const { id } = useParams<{ id: string }>();
  const f = founders.find((x) => x.id === id);
  const [p, setP] = useState<Profile | null>(null);
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [tone, setTone] = useState<Tone>("friendly");
  const [hook, setHook] = useState("");
  const [mode, setMode] = useState<Mode>("new");
  const [msg, setMsg] = useState<{ ok: boolean; t: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [smtp, setSmtp] = useState<{ configured: boolean; missing: string[] } | null>(null);
  const [proof, setProof] = useState("");
  const [offers, setOffers] = useState<string[]>([]);
  const [edu, setEdu] = useState("");
  const [comps, setComps] = useState("");

  useEffect(() => {
    fetch("/api/send").then((r) => r.json()).then(setSmtp).catch(() => setSmtp(null));
  }, []);

  useEffect(() => {
    const prof = load<Profile | null>("profile", null);
    if (!prof || !f) return;
    setP(prof);
    const hk = load<string>(`hook:${f.startupId}`, "");
    setHook(hk);
    const saved = getOutreach().find((o) => o.founderId === f.id);
    const qm = new URLSearchParams(window.location.search).get("mode");
    const md: Mode = saved && qm === "followup" ? "followup" : saved && qm === "reply" ? "reply" : "new";
    setMode(md);
    const m = matchOne(prof, f);
    const e = md === "followup" && saved ? buildFollowUp(prof, m, saved) : md === "reply" && saved ? buildReplyBack(prof, m, saved) : saved ?? buildEmail(prof, m, "friendly", { hook: hk });
    setSubject(e.subject); setBody(e.body);
  }, [f]);

  if (!f) return <Shell step={3} title="Founder not found"><Link href="/people" className="btn ink">Back</Link></Shell>;
  if (!p) return <Shell step={3} title="Add your profile first"><Link href="/onboarding" className="btn blue">Add background</Link></Shell>;
  const m = matchOne(p, f);
  const first = f.name.split(" ")[0];
  const health = checkEmail(subject, body, m, p);

  const gaps = [
    { ok: !!p.proof?.length, label: "Your proof of work" },
    { ok: !!p.offers?.length, label: "What you can do for them" },
    { ok: f.education.length > 0 || f.pastCompanies.length > 0, label: `${first}’s background` },
    { ok: !!hook.trim() || !!m.startup.signal?.text, label: `Something specific about ${m.startup.name}` },
    { ok: f.emailStatus === "verified", label: "Verified email (needs the email pipeline)" },
  ];

  const rewrite = (t: Tone, hk = hook, prof = p) => { setTone(t); const e = buildEmail(prof, matchOne(prof, f), t, { hook: hk }); setSubject(e.subject); setBody(e.body); setMode("new"); };
  const applyHook = () => { save(`hook:${f.startupId}`, hook.trim()); rewrite(tone, hook.trim()); setMsg({ ok: true, t: "Email rewritten with your company line." }); };
  function applyGaps() {
    const np: Profile = { ...p!, proof: proof.trim() ? lines(proof) : p!.proof, offers: offers.length ? offers : p!.offers };
    save("profile", np); setP(np);
    saveFounder(f!.id, { ...(edu.trim() ? { education: csv(edu) } : {}), ...(comps.trim() ? { pastCompanies: csv(comps) } : {}) });
    rewrite(tone, hook, np);
    setProof(""); setOffers([]); setEdu(""); setComps("");
    setMsg({ ok: true, t: "Details saved and the email was rewritten." });
  }
  const saveDraft = () => { upsert({ founderId: f.id, subject, body }); setMsg({ ok: true, t: "Draft saved. Find it in the tracker." }); };
  const copy = async () => { try { await navigator.clipboard.writeText(`Subject: ${subject}\n\n${body}`); setMsg({ ok: true, t: "Copied. Paste it into any mail app." }); } catch { setMsg({ ok: false, t: "Could not copy. Select the text and copy it manually." }); } };
  const openMail = () => {
  const to = f.email ?? "";
  const gmail =
    "https://mail.google.com/mail/?view=cm&fs=1" +
    `&to=${encodeURIComponent(to)}` +
    `&su=${encodeURIComponent(subject)}` +
    `&body=${encodeURIComponent(body)}`;
  const w = window.open(gmail, "_blank", "noopener,noreferrer");
  if (!w) window.location.href = `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
};

  async function send() {
    setBusy(true); setMsg(null);
    try {
      const r = await fetch("/api/send", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ subject, body }) });
      const j = await r.json();
      if (j.ok) {
        const prev = getOutreach().find((o) => o.founderId === f!.id);
        if (mode === "reply") upsert({ founderId: f!.id, subject, body });
        else upsert({ founderId: f!.id, subject, body, status: mode === "followup" ? "followup" : "sent", sentAt: Date.now(), followups: mode === "followup" ? (prev?.followups ?? 0) + 1 : prev?.followups ?? 0 });
        setMsg({ ok: true, t: "Test email sent to your own inbox and tracked." });
      } else setMsg({ ok: false, t: j.error });
    } catch { setMsg({ ok: false, t: "Could not reach the server. Is npm run dev running?" }); }
    setBusy(false);
  }

  const missingGaps = !gaps[0].ok || !gaps[1].ok || !gaps[2].ok;

  return (
    <Shell step={3} title={mode === "followup" ? `Follow-up to ${f.name}` : mode === "reply" ? `Reply to ${f.name}` : `Email to ${f.name}`} sub={`${f.role || "Founder"}, ${m.startup.name}`}>
      <div className="notice">🔒 Test mode: “Send” delivers only to your own inbox. Nothing goes to the founder.</div>
      {smtp && !smtp.configured && (
        <div className="notice" style={{ background: "#fee2e2", color: "#b91c1c" }}>
          Sending is not set up yet. Missing: <b>{smtp.missing.join(", ")}</b>. Create a file named exactly <b>.env.local</b> in the project root (next to package.json), add the 5 values, then stop and restart <b>npm run dev</b>. On Windows, check it was not saved as .env.local.txt. You can still copy the email below.
        </div>
      )}
      <div className="two">
        <div className="bento">
          <div className="hrow" style={{ marginBottom: 14, justifyContent: "space-between", flexWrap: "wrap" }}>
            <span className="tone">{TONES.map(([t, l]) => <button key={t} type="button" className={tone === t && mode === "new" ? "on" : ""} onClick={() => rewrite(t)}>{l}</button>)}</span>
            {mode !== "new" && <span className="badge warn">{mode === "followup" ? "Follow-up mode" : "Reply mode"}</span>}
          </div>
          <div className="hookrow">
            <input className="inp" value={hook} onChange={(e) => setHook(e.target.value)} placeholder={`One true thing you noticed about ${m.startup.name} (e.g. your focus on trust and fair play)`} />
            <button className="btn ink sm" type="button" onClick={applyHook}>Apply</button>
          </div>
          <p className="muted" style={{ fontSize: ".78rem", margin: "0 0 14px" }}>Added as: “What caught my attention at {m.startup.name} is …”. Applying rewrites the email.</p>
          <div className="mailhead">
            <div><span>To</span><b style={{ fontWeight: 600 }}>{f.name} {f.email ? `<${f.email}>` : "(email not found yet)"}</b></div>
            <div><span>Subject</span><input value={subject} onChange={(e) => setSubject(e.target.value)} /></div>
          </div>
          <textarea className="mailbody" value={body} onChange={(e) => setBody(e.target.value)} />
          <div className="row2" style={{ marginTop: 16 }}>
            <button className="btn blue" disabled={busy || (!!smtp && !smtp.configured)} onClick={send}>{busy ? "Sending…" : "Send test to me"}</button>
            <button className="btn ink" onClick={saveDraft}>Save draft</button>
            <button className="btn ghost" type="button" onClick={copy}>Copy</button>
            <button className="btn ghost" type="button" onClick={openMail}>Open in Gmail</button>
          </div>
          {msg && <p className={msg.ok ? "okmsg" : "err"} style={{ marginTop: 12 }}>{msg.t}</p>}
        </div>

        <div className="stack">
          <div className="bento">
            <h3 className="d" style={{ marginBottom: 12 }}>Make this email stronger</h3>
            <ul className="hl" style={{ marginTop: 0 }}>{gaps.map((g) => <li key={g.label} className={g.ok ? "good" : "warn"}>{g.label}</li>)}</ul>
            {missingGaps && (
              <div className="stack" style={{ marginTop: 16 }}>
                {!gaps[0].ok && <label className="lbl">Your proof of work (one per line, start with a verb)<textarea className="inp" rows={3} value={proof} onChange={(e) => setProof(e.target.value)} placeholder="built a cold-email tool that ranks founders and drafts emails" /></label>}
                {!gaps[1].ok && <Picker label="What can you do for startups?" options={OFFERS} value={offers} onChange={setOffers} placeholder="Pick what you can help with" />}
                {!gaps[2].ok && <>
                  <label className="lbl">{first}’s education (comma separated)<input className="inp" value={edu} onChange={(e) => setEdu(e.target.value)} placeholder="e.g. IIT Madras" /></label>
                  <label className="lbl">{first}’s past companies (comma separated)<input className="inp" value={comps} onChange={(e) => setComps(e.target.value)} placeholder="e.g. Razorpay" /></label>
                </>}
                <button className="btn blue sm" type="button" onClick={applyGaps}>Save and rewrite email</button>
              </div>
            )}
            <Link href={`/people/${f.id}`} className="muted" style={{ display: "inline-block", marginTop: 12, fontWeight: 600, fontSize: ".85rem" }}>Edit all details ↗</Link>
          </div>
          <Brief f={f} s={m.startup} m={m} />
          <div className="bento">
            <div className="hrow">
              <div className="mring" style={{ ["--p" as string]: health.score }}><b>{health.score}</b></div>
              <div><h3 className="d">Pre-send check</h3><small className="muted">Updates as you edit</small></div>
            </div>
            <ul className="hl">{health.checks.map((c, i) => <li key={i} className={c.level}>{c.text}</li>)}</ul>
          </div>
        </div>
      </div>
    </Shell>
  );
}