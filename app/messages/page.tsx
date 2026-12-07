"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Shell from "@/components/Shell";
import Brief from "@/components/Brief";
import { founders, startups, type Startup } from "@/lib/data";
import { matchOne, reasonText } from "@/lib/match";
import { checkEmail } from "@/lib/health";
import { getOutreach, load, removeOutreach, upsert, type Outreach } from "@/lib/store";
import { fmtDay, fmtTime, hourLabel, isPast, spread, weekOf } from "@/lib/schedule";
import type { Profile } from "@/lib/extract";
import { useMounted } from "@/lib/useMounted";

const H0 = 6, H1 = 22; // planner track: 6 AM to 10 PM
const key = (d: Date) => d.toDateString();
const initials = (n: string) => n.split(" ").map((w) => w[0]).join("").slice(0, 2);
const FALLBACK: Startup = { id: "", name: "Unknown company", domain: "", website: "", careersUrl: null, linkedin: null, sector: "", stage: "", city: "", why: "", sourceUrl: "" };
const coName = (startupId: string) => startups.find((x) => x.id === startupId)?.name ?? "";
const known = (founderId: string) => founders.some((x) => x.id === founderId);

function MessagesInner() {
  const [p, setP] = useState<Profile | null>(null);
  const [items, setItems] = useState<Outreach[]>([]);
  const [tab, setTab] = useState<"drafts" | "outbox">("drafts");
  const [planning, setPlanning] = useState(false);
  const [i, setI] = useState(0);
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [week, setWeek] = useState(0);
  const [on, setOn] = useState<Record<string, boolean>>({});
  const [from, setFrom] = useState(10);
  const [to, setTo] = useState(14);
  const [modal, setModal] = useState(false);
  const [toast, setToast] = useState("");
  const [auto, setAuto] = useState(false);
  const [busy, setBusy] = useState("");

  const refresh = () => setItems(getOutreach());
  useEffect(() => { setP(load<Profile | null>("profile", null)); refresh(); }, []);
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(""), 5000); return () => clearTimeout(t); }, [toast]);

  const drafts = items.filter((o) => o.status === "drafted");
  const queued = items.filter((o) => o.status === "scheduled").sort((a, b) => (a.scheduledAt ?? 0) - (b.scheduledAt ?? 0));
  const sent = items.filter((o) => o.status === "sent" || o.status === "followup").sort((a, b) => (b.sentAt ?? 0) - (a.sentAt ?? 0));
  const idx = Math.min(i, Math.max(drafts.length - 1, 0));
  const cur = drafts[idx];
  useEffect(() => { if (cur) { setSubject(cur.subject); setBody(cur.body); } }, [cur?.founderId]); // eslint-disable-line react-hooks/exhaustive-deps

  const f = cur ? founders.find((x) => x.id === cur.founderId) : undefined;
  const s: Startup | undefined = f ? startups.find((x) => x.id === f.startupId) ?? { ...FALLBACK, id: f.startupId } : undefined;
  const m = f && p ? matchOne(p, f) : null;
  const h = m && p ? checkEmail(subject, body, m, p) : null;
  const broken = drafts.filter((o) => !known(o.founderId)).length;

  const days = useMemo(() => weekOf(week), [week]);
  const isOn = (d: Date) => on[key(d)] ?? (d.getDay() >= 1 && d.getDay() <= 5);
  const chosen = days.filter((d) => isOn(d) && !isPast(d));

  const save = () => { if (cur && f) upsert({ founderId: cur.founderId, subject, body }); };
  const go = (d: number) => { save(); refresh(); setI(Math.max(0, Math.min(drafts.length - 1, idx + d))); };
  const del = () => { if (!cur) return; removeOutreach(cur.founderId); refresh(); setI(Math.max(0, idx - 1)); };
  const delBroken = () => { drafts.filter((o) => !known(o.founderId)).forEach((o) => removeOutreach(o.founderId)); refresh(); setI(0); setToast("Removed drafts for founders that are not in your database."); };

  async function sendOne(o: Outreach) {
    try {
      const r = await fetch("/api/send", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ subject: o.subject, body: o.body }) });
      const j = await r.json();
      if (j.ok) { upsert({ founderId: o.founderId, status: "sent", sentAt: Date.now() }); return true; }
    } catch {}
    return false;
  }
  async function sendNow(o: Outreach) {
    setBusy(o.founderId);
    const ok = await sendOne(o);
    setBusy(""); refresh();
    setToast(ok ? "Test email sent to your own inbox." : "Send failed. Check your SMTP settings.");
  }
  useEffect(() => {
    if (!auto) return;
    const t = setInterval(async () => {
      const due = getOutreach().filter((o) => o.status === "scheduled" && (o.scheduledAt ?? 0) <= Date.now());
      for (const o of due) await sendOne(o);
      if (due.length) setItems(getOutreach());
    }, 20000);
    return () => clearInterval(t);
  }, [auto]);

  function confirm() {
    save();
    const list = getOutreach().filter((o) => o.status === "drafted" && known(o.founderId));
    if (!list.length) { setModal(false); setToast("No valid drafts to schedule."); return; }
    const times = spread(list.length, chosen, from, to).map((t) => Math.max(t, Date.now() + 60000));
    list.forEach((o, k) => upsert({ founderId: o.founderId, status: "scheduled", scheduledAt: times[k] }));
    refresh(); setModal(false); setPlanning(false); setTab("outbox"); setI(0);
    setToast(`${list.length} emails scheduled from ${fmtDay(Math.min(...times))} to ${fmtDay(Math.max(...times))}.`);
  }

  return (
    <Shell step={3} title="Messages" sub="Review each draft, then schedule them all. While testing, every send goes to your own inbox.">
      <div className="tabs">
        <button type="button" className={tab === "drafts" ? "on" : ""} onClick={() => setTab("drafts")}>Drafts <span>{drafts.length}</span></button>
        <button type="button" className={tab === "outbox" ? "on" : ""} onClick={() => { setTab("outbox"); refresh(); }}>Outbox <span>{queued.length + sent.length}</span></button>
      </div>

      {tab === "drafts" && !planning && !cur && (
        <div className="bento stack"><p>No drafts yet. Select founders on the People page and we will draft an email for each.</p><Link href="/people" className="btn blue">Select founders</Link></div>
      )}

      {tab === "drafts" && !planning && cur && (!f || !s) && (
        <div className="bento stack">
          <b>This draft can’t be shown</b>
          <p className="muted">It belongs to a founder (id {cur.founderId}) who is not in your current database, probably because the data changed after the draft was made.</p>
          <div className="row2">
            <button type="button" className="btn blue sm" onClick={del}>Delete this draft</button>
            {broken > 1 && <button type="button" className="btn ghost sm" onClick={delBroken}>Delete all {broken} broken drafts</button>}
            <Link href="/people" className="btn ghost sm">Draft again from People</Link>
          </div>
        </div>
      )}

      {tab === "drafts" && !planning && cur && f && s && (
        <div className="rv2">
          <div className="bento">
            <div className="hrow" style={{ justifyContent: "space-between", marginBottom: 12 }}>
              <b className="muted" style={{ fontSize: ".85rem" }}>{idx + 1} of {drafts.length}</b>
              {h && <span className={`badge ${h.score >= 80 ? "ok" : "warn"}`}>Check {h.score}</span>}
            </div>
            <div className="mailhead">
              <div><span>To</span><b style={{ fontWeight: 600 }}>{f.name} {f.email ? `<${f.email}>` : "(email not found yet)"}</b></div>
              <div><span>Subject</span><input value={subject} onChange={(e) => setSubject(e.target.value)} /></div>
            </div>
            <textarea className="mailbody" value={body} onChange={(e) => setBody(e.target.value)} />
            <div className="qbar">
              <button type="button" className="btn ghost sm" onClick={del}>Delete</button>
              <span style={{ flex: 1 }} />
              <button type="button" className="btn ghost sm" onClick={() => { save(); refresh(); setToast("Draft saved."); }}>Save</button>
              <button type="button" className="btn ghost sm" disabled={idx === 0} onClick={() => go(-1)}>←</button>
              <button type="button" className="btn ink sm" disabled={idx >= drafts.length - 1} onClick={() => go(1)}>Next →</button>
              <button type="button" className="btn blue sm" onClick={() => { save(); setPlanning(true); }}>Schedule all {drafts.length - broken} →</button>
            </div>
          </div>

          <div className="stack">
            <div className="bento">
              <div className="who"><span className="av lg">{initials(f.name)}</span><span><b>{f.name}</b><br /><small className="muted">{[f.role, s.name].filter(Boolean).join(" at ")}</small></span></div>
              <div className="tags">{m?.reasons.map((r) => <span key={r.type + r.value} className={`tg-${r.type}`}>{reasonText(r)}</span>)}</div>
              <p className="eyebrow" style={{ marginTop: 16 }}>Experience</p>
              {f.pastCompanies.length ? <ul className="tl">{f.pastCompanies.map((c) => <li key={c}>{c}</li>)}</ul> : <p className="muted">Not added yet.</p>}
              <p className="eyebrow" style={{ marginTop: 14 }}>Education</p>
              {f.education.length ? <ul className="tl">{f.education.map((c) => <li key={c}>{c}</li>)}</ul> : <p className="muted">Not added yet.</p>}
              {f.linkedin && <a className="muted" style={{ display: "inline-block", marginTop: 12, fontWeight: 600 }} href={f.linkedin} target="_blank" rel="noreferrer">LinkedIn ↗</a>}
            </div>
            {m && <Brief f={f} s={s} m={m} />}
          </div>
        </div>
      )}

      {tab === "drafts" && planning && (
        <div className="bento">
          <div className="hrow" style={{ justifyContent: "space-between", flexWrap: "wrap", gap: 10 }}>
            <div className="hrow"><button type="button" className="btn ghost sm" onClick={() => setPlanning(false)}>←</button><b>{drafts.length - broken} emails</b></div>
            <div className="hrow">
              <button type="button" className="btn ghost sm" onClick={() => setWeek(week - 1)}>‹</button>
              <b style={{ fontSize: ".88rem" }}>{week === 0 ? "This week" : "Week of"} · {fmtDay(days[0])} to {fmtDay(days[6])}</b>
              <button type="button" className="btn ghost sm" onClick={() => setWeek(week + 1)}>›</button>
            </div>
          </div>
          <h3 className="d" style={{ margin: "18px 0 6px" }}>When should these emails start?</h3>
          <div className="hrow" style={{ marginBottom: 14, flexWrap: "wrap" }}>
            <span className="muted" style={{ fontWeight: 600, fontSize: ".88rem" }}>Send between</span>
            <select className="inp" style={{ width: "auto" }} value={from} onChange={(e) => { const v = Number(e.target.value); setFrom(v); if (to <= v) setTo(v + 1); }}>{Array.from({ length: H1 - H0 }, (_, k) => H0 + k).map((v) => <option key={v} value={v}>{hourLabel(v)}</option>)}</select>
            <span className="muted">and</span>
            <select className="inp" style={{ width: "auto" }} value={to} onChange={(e) => setTo(Number(e.target.value))}>{Array.from({ length: H1 - from }, (_, k) => from + 1 + k).map((v) => <option key={v} value={v}>{hourLabel(v)}</option>)}</select>
          </div>
          {days.map((d) => {
            const past = isPast(d), act = isOn(d) && !past;
            return (
              <div className="prow" key={key(d)}>
                <label className="sw"><input type="checkbox" disabled={past} checked={act} onChange={() => setOn({ ...on, [key(d)]: !isOn(d) })} /><b>{fmtDay(d)}</b></label>
                <div className="track">{act && <i style={{ left: `${((from - H0) / (H1 - H0)) * 100}%`, width: `${((to - from) / (H1 - H0)) * 100}%` }} />}</div>
                <span className="muted prange">{past ? "Passed" : act ? `${hourLabel(from)} to ${hourLabel(to)}` : "Off"}</span>
              </div>
            );
          })}
          <div className="qbar" style={{ marginTop: 18 }}>
            <span className="muted" style={{ fontSize: ".85rem", flex: 1 }}>{drafts.length - broken} emails across {chosen.length ? chosen.map((d) => fmtDay(d)).join(", ") : "no days selected"}</span>
            <button type="button" className="btn blue" disabled={!chosen.length || drafts.length - broken < 1} onClick={() => setModal(true)}>Schedule {drafts.length - broken} emails</button>
          </div>
        </div>
      )}

      {tab === "outbox" && (
        <div className="stack">
          <label className="sw"><input type="checkbox" checked={auto} onChange={(e) => setAuto(e.target.checked)} /> Auto-send test emails when due (keep this tab open)</label>
          {queued.length === 0 && sent.length === 0 && <div className="bento">Nothing here yet. Schedule your drafts to see them in the outbox.</div>}
          {queued.length > 0 && <p className="eyebrow">Scheduled · {queued.length}</p>}
          {queued.map((o) => { const x = founders.find((y) => y.id === o.founderId); if (!x) return null; return (
            <div className="bento obrow" key={o.founderId}>
              <span className="av">{initials(x.name)}</span>
              <div style={{ flex: 1 }}><b>{x.name}</b> <small className="muted">· {coName(x.startupId)}</small><br /><small className="muted">{o.subject}</small></div>
              <span className="badge warn">{o.scheduledAt ? `${fmtDay(o.scheduledAt)}, ${fmtTime(o.scheduledAt)}` : "Scheduled"}</span>
              <button type="button" className="btn blue sm" disabled={busy === o.founderId} onClick={() => sendNow(o)}>{busy === o.founderId ? "Sending…" : "Send test now"}</button>
              <button type="button" className="btn ghost sm" onClick={() => { upsert({ founderId: o.founderId, status: "drafted", scheduledAt: undefined }); refresh(); }}>Unschedule</button>
            </div>); })}
          {sent.length > 0 && <p className="eyebrow" style={{ marginTop: 10 }}>Sent · {sent.length}</p>}
          {sent.map((o) => { const x = founders.find((y) => y.id === o.founderId); if (!x) return null; return (
            <div className="bento obrow" key={o.founderId}>
              <span className="av">{initials(x.name)}</span>
              <div style={{ flex: 1 }}><b>{x.name}</b> <small className="muted">· {coName(x.startupId)}</small><br /><small className="muted">{o.subject}</small></div>
              <span className="badge ok">Sent {o.sentAt ? fmtDay(o.sentAt) : ""}</span>
              <Link href="/tracker" className="muted">Tracker</Link>
            </div>); })}
        </div>
      )}

      {modal && (
        <div className="modal" onClick={() => setModal(false)}>
          <div className="mcard" onClick={(e) => e.stopPropagation()}>
            <h3 className="d">Schedule {drafts.length - broken} emails</h3>
            <ul className="mlist">{chosen.map((d) => <li key={key(d)}><b>{fmtDay(d)}</b><span>{hourLabel(from)} to {hourLabel(to)}</span></li>)}</ul>
            <p className="muted" style={{ fontSize: ".82rem" }}>Times are in your local time ({Intl.DateTimeFormat().resolvedOptions().timeZone}). Until each email sends you can unschedule it from the Outbox. Test mode: sends go to your own inbox.</p>
            <div className="row2" style={{ justifyContent: "flex-end" }}>
              <button type="button" className="btn ghost sm" onClick={() => setModal(false)}>Change days</button>
              <button type="button" className="btn blue sm" onClick={confirm}>Schedule emails</button>
            </div>
          </div>
        </div>
      )}
      {toast && <div className="toast">{toast}</div>}
    </Shell>
  );
}

export default function Messages() {
  const mounted = useMounted();
  if (!mounted) {
    return (
      <Shell step={3} title="Messages" sub="Review each draft, then schedule them all. While testing, every send goes to your own inbox.">
        <div className="bento">Loading…</div>
      </Shell>
    );
  }
  return <MessagesInner />;
}