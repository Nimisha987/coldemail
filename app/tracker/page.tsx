"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import Shell from "@/components/Shell";
import { founders, startupOf } from "@/lib/data";
import { daysSince, followUpDue } from "@/lib/followup";
import { fmtDay } from "@/lib/schedule";
import { getOutreach, LABEL, STATUSES, upsert, type Outreach, type Status } from "@/lib/store";

export default function Tracker() {
  const [items, setItems] = useState<Outreach[]>([]);
  const [checking, setChecking] = useState(false);
  const [note, setNote] = useState<{ ok: boolean; t: string } | null>(null);
  useEffect(() => { setItems(getOutreach()); }, []);
  const refresh = () => setItems(getOutreach());
  const move = (founderId: string, status: Status) => { upsert({ founderId, status }); refresh(); };

  async function checkReplies() {
    const open = getOutreach().filter((o) => o.status === "sent" || o.status === "followup");
    if (!open.length) { setNote({ ok: true, t: "Nothing to check yet. Send an email first." }); return; }
    setChecking(true); setNote(null);
    try {
      const r = await fetch("/api/replies", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: open.map((o) => ({ founderId: o.founderId, subject: o.subject, email: founders.find((f) => f.id === o.founderId)?.email ?? null, since: o.sentAt ?? o.updatedAt })) }),
      });
      const j = await r.json();
      if (!j.ok) setNote({ ok: false, t: j.error });
      else {
        const seen = new Set<string>();
        (j.found as { founderId: string; at: number }[]).forEach((x) => { if (!seen.has(x.founderId)) { seen.add(x.founderId); upsert({ founderId: x.founderId, status: "replied", repliedAt: x.at }); } });
        refresh();
        setNote({ ok: true, t: seen.size ? `${seen.size} new ${seen.size > 1 ? "replies" : "reply"} found and moved to Replied.` : "No new replies yet." });
      }
    } catch { setNote({ ok: false, t: "Could not reach the server." }); }
    setChecking(false);
  }

  const contacted = items.filter((i) => i.status !== "drafted" && i.status !== "scheduled").length;
  const replies = items.filter((i) => i.status === "replied" || i.status === "meeting").length;
  const meetings = items.filter((i) => i.status === "meeting").length;
  const due = items.filter((i) => followUpDue(i)).length;
  const rate = contacted ? Math.round((replies / contacted) * 100) : 0;

  return (
    <Shell step={4} title="Outreach tracker" sub="Who you contacted, who replied, and what to do next.">
      {items.length === 0 ? (
        <div className="bento stack"><p>No outreach yet. Pick a founder and write your first email.</p><Link href="/people" className="btn blue">Find founders</Link></div>
      ) : (
        <>
          <div className="hrow" style={{ marginBottom: 16, flexWrap: "wrap" }}>
            <button type="button" className="btn blue sm" disabled={checking} onClick={checkReplies}>{checking ? "Checking inbox…" : "Check for replies"}</button>
            <span className="muted" style={{ fontSize: ".82rem" }}>Reads your inbox (sender, subject, date only). In test mode, reply to your own [TEST] email to try it.</span>
          </div>
          {note && <p className={note.ok ? "okmsg" : "err"} style={{ marginBottom: 14 }}>{note.t}</p>}
          <div className="stats4">
            <div className="stat"><b>{contacted}</b><span>Contacted</span></div>
            <div className="stat"><b>{rate}%</b><span>Reply rate</span></div>
            <div className="stat"><b>{meetings}</b><span>Meetings booked</span></div>
            <div className="stat"><b>{due}</b><span>Follow-ups due</span></div>
          </div>
          <div className="board">
            {STATUSES.map((s) => (
              <div className="colm" key={s}>
                <h3 className="d cap">{LABEL[s]} · {items.filter((i) => i.status === s).length}</h3>
                {items.filter((i) => i.status === s).map((o) => {
                  const f = founders.find((x) => x.id === o.founderId);
                  if (!f) return null;
                  const d = daysSince(o);
                  return (
                    <div className="bento kc" key={o.founderId}>
                      <b>{f.name}</b><small className="muted">{startupOf(f.startupId).name}</small>
                      {(s === "sent" || s === "followup") && <small className="muted">{d === 0 ? "Today" : `${d} day${d > 1 ? "s" : ""} ago`}{o.followups ? ` · ${o.followups} follow-up${o.followups > 1 ? "s" : ""}` : ""}</small>}
                      {s === "replied" && <small className="muted">Replied {o.repliedAt ? fmtDay(o.repliedAt) : ""}</small>}
                      {followUpDue(o) && <span className="badge warn">Follow-up due</span>}
                      <select className="inp" value={o.status} onChange={(e) => move(o.founderId, e.target.value as Status)}>{STATUSES.map((x) => <option key={x} value={x}>{LABEL[x]}</option>)}</select>
                      <input className="inp" placeholder="Add a note" defaultValue={o.note ?? ""} onBlur={(e) => upsert({ founderId: o.founderId, note: e.target.value })} />
                      {s === "replied" ? <Link href={`/compose/${f.id}?mode=reply`} className="btn blue sm">Draft reply</Link>
                        : followUpDue(o) ? <Link href={`/compose/${f.id}?mode=followup`} className="btn blue sm">Draft follow-up</Link>
                        : <Link href={`/compose/${f.id}`} className="muted">Open email</Link>}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </>
      )}
    </Shell>
  );
}