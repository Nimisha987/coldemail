"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Shell from "@/components/Shell";
import { founders } from "@/lib/data";
import { matchOne, rankAll, reasonText } from "@/lib/match";
import { buildEmail } from "@/lib/emailTemplate";
import { getOutreach, load, upsert } from "@/lib/store";
import type { Profile } from "@/lib/extract";

const initials = (n: string) => n.split(" ").map((w) => w[0]).join("").slice(0, 2);

export default function People() {
  const router = useRouter();
  const [p, setP] = useState<Profile | null>(null);
  const [q, setQ] = useState("");
  const [only, setOnly] = useState(false);
  const [contacted, setContacted] = useState<string[]>([]);
  const [sel, setSel] = useState<string[]>([]);

  useEffect(() => {
    const x = load<Profile | null>("profile", null);
    if (!x) router.replace("/onboarding");
    else { setP(x); setContacted(getOutreach().map((o) => o.founderId)); }
  }, [router]);

  const ms = useMemo(() => (p ? rankAll(p) : []), [p]);
  if (!p) return <Shell step={2} title="Loading…"><span /></Shell>;

  const list = ms.filter((m) => (!only || m.reasons.length + m.fit.length > 0) && `${m.founder.name} ${m.startup.name} ${m.startup.sector}`.toLowerCase().includes(q.toLowerCase()));
  const toggle = (id: string) => setSel((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  const filled = ms.filter((m) => m.hasData).length;

  // Creates a draft for every selected founder (skips ones you already started) and opens the review queue.
  function draftSelected() {
    const prof = p!;
    sel.forEach((id) => {
      if (getOutreach().some((o) => o.founderId === id)) return;
      const f = founders.find((x) => x.id === id);
      if (!f) return;
      const e = buildEmail(prof, matchOne(prof, f), "friendly", { hook: load<string>(`hook:${f.startupId}`, "") });
      upsert({ founderId: id, subject: e.subject, body: e.body });
    });
    router.push("/messages");
  }

  return (
    <Shell step={2} title={`Founders for ${p.name.split(" ")[0]}`} sub="Ranked by shared background and company fit. Select founders to draft emails in bulk.">
      {filled < ms.length && (
        <div className="notice" style={{ background: "#fef3c7", color: "#92400e" }}>
          Only {filled} of {ms.length} founders have details added, so many scores show “–”. <Link href="/data" style={{ textDecoration: "underline" }}>Add founder details</Link> to get real matches.
        </div>
      )}
      <div className="toolbar">
        <input className="inp" placeholder="Search founder, startup or sector" value={q} onChange={(e) => setQ(e.target.value)} />
        <label className="sw"><input type="checkbox" checked={only} onChange={(e) => setOnly(e.target.checked)} /> Only show matches</label>
        <button className="btn ghost sm" type="button" onClick={() => setSel(ms.slice(0, 10).map((m) => m.founder.id))}>Select top 10</button>
        <span className="muted" style={{ marginLeft: "auto", fontWeight: 600, fontSize: ".88rem" }}>{list.length} of {ms.length} founders</span>
      </div>
      <div className="stack">
        {list.length === 0 && <div className="bento">No founders match this search.</div>}
        {list.map((m) => (
          <div className={`bento pc ${sel.includes(m.founder.id) ? "picked" : ""}`} key={m.founder.id}>
            <div className="who">
              <input type="checkbox" className="ck" aria-label={`Select ${m.founder.name}`} checked={sel.includes(m.founder.id)} onChange={() => toggle(m.founder.id)} />
              <span className="av">{initials(m.founder.name)}</span>
              <span>
                <b>{m.founder.name}</b>{contacted.includes(m.founder.id) && <span className="badge ok" style={{ marginLeft: 8 }}>In queue</span>}
                <br /><small className="muted">{[m.founder.role, m.startup.name].filter(Boolean).join(" · ")}</small>
                <br /><small className="muted">{[m.startup.sector, m.startup.stage, m.startup.city].filter(Boolean).join(" · ")}</small>
              </span>
            </div>
            <div className="tags">
              {m.reasons.map((r) => <span key={r.type + r.value} className={`tg-${r.type}`}>{reasonText(r)}</span>)}
              {m.fit.map((x) => <span key={x.label} className="tg-fit">{x.label}</span>)}
              {!m.reasons.length && !m.fit.length && <span>{m.hasData ? "No overlap yet" : "No details added yet"}</span>}
            </div>
            <div className="rt">
              <div className="mring" style={{ ["--p" as string]: m.pct }} title={m.hasData ? `${m.score} points` : "No details added yet"}><b>{m.hasData || m.score ? m.pct : "–"}</b></div>
              <div className="acts">
                <Link className="btn ink sm" href={`/people/${m.founder.id}`}>View</Link>
                <Link className="btn blue sm" href={`/compose/${m.founder.id}`}>Write email</Link>
              </div>
            </div>
          </div>
        ))}
      </div>
      {sel.length > 0 && (
        <div className="selbar">
          <b>{sel.length} selected</b>
          <button className="btn ghost sm" type="button" onClick={() => setSel([])}>Clear</button>
          <button className="btn blue sm" type="button" onClick={draftSelected}>Draft {sel.length} emails →</button>
        </div>
      )}
    </Shell>
  );
}