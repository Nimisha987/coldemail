
"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import Shell from "@/components/Shell";
import Brief from "@/components/Brief";
import { founders, startupOf } from "@/lib/data";
import { matchOne, reasonText } from "@/lib/match";
import { load } from "@/lib/store";
import type { Profile } from "@/lib/extract";

const initials = (n: string) => n.split(" ").map((w) => w[0]).join("").slice(0, 2);

export default function FounderPage() {
  const { id } = useParams<{ id: string }>();
  const f = founders.find((x) => x.id === id);
  const [p, setP] = useState<Profile | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setP(load<Profile | null>("profile", null));
    setReady(true);
  }, [id]);

  if (!f) return <Shell step={2} title="Founder not found"><Link href="/people" className="btn ink">Back to founders</Link></Shell>;
  if (!ready) return <Shell step={2} title="Loading…"><span /></Shell>;

  const s = startupOf(f.startupId);
  const m = p ? matchOne(p, f) : null;

  return (
    <Shell step={2} title={f.name} sub={`${f.role || "Founder"} at ${s.name}`}>
      <div className="hd">
        <span className="av lg">{initials(f.name)}</span>
        <div style={{ flex: 1 }}>
          <h3 className="d" style={{ fontSize: "1.3rem" }}>{f.name}</h3>
          <small className="muted">{[f.role, s.name, f.city].filter(Boolean).join(" · ")}</small>
        </div>
        {m && <div className="mring big" style={{ ["--p" as string]: m.pct }} title={`${m.score} points`}><b>{m.pct}</b></div>}
        <Link href={`/compose/${f.id}`} className="btn blue">Write email</Link>
      </div>

      {m && (
        <div className="bento" style={{ marginBottom: 18 }}>
          <p className="eyebrow">What you share</p>
          <div className="tags">
            {m.reasons.length
              ? m.reasons.map((r) => <span key={r.type + r.value} className={`tg-${r.type}`}>{reasonText(r)}</span>)
              : <span>No overlap yet.</span>}
          </div>
        </div>
      )}

      <div className="two">
        <div className="stack">
          <div className="bento">
            <h3 className="d" style={{ marginBottom: 14 }}>About {f.name.split(" ")[0]}</h3>
            <dl className="kv">
              <dt>Role</dt><dd>{f.role || "Not added yet"}</dd>
              <dt>City</dt><dd>{f.city || "Not added yet"}</dd>
              <dt>Education</dt><dd>{f.education.length ? f.education.join(", ") : "Not added yet"}</dd>
              <dt>Past companies</dt><dd>{f.pastCompanies.length ? f.pastCompanies.join(", ") : "Not added yet"}</dd>
              <dt>Email</dt>
              <dd>{f.email ?? "Not found yet"} {f.email && <span className={`badge ${f.emailStatus === "verified" ? "ok" : "warn"}`}>{f.emailStatus}</span>}</dd>
            </dl>
            <div className="links2" style={{ marginTop: 16 }}>
              {f.linkedin && <a href={f.linkedin} target="_blank" rel="noreferrer">LinkedIn ↗</a>}
              {f.twitter && <a href={f.twitter} target="_blank" rel="noreferrer">X / Twitter ↗</a>}
              {f.sourceUrl && <a href={f.sourceUrl} target="_blank" rel="noreferrer">Source ↗</a>}
              {s.website && <a href={s.website} target="_blank" rel="noreferrer">Website ↗</a>}
            </div>
          </div>

          {(f.experience?.length || f.eduDetail?.length) ? (
            <div className="bento">
              {!!f.experience?.length && <>
                <h3 className="d" style={{ marginBottom: 6 }}>Career</h3>
                <ul className="tl">
                  {f.experience.map((e, i) => (
                    <li key={i}>
                      <b>{e.role}</b> <span className="muted">· {e.org}</span>
                      {e.period && <><br /><small className="muted">{e.period}</small></>}
                    </li>
                  ))}
                </ul>
              </>}
              {!!f.eduDetail?.length && <>
                <p className="eyebrow" style={{ marginTop: 18 }}>Education</p>
                <ul className="tl">{f.eduDetail.map((e) => <li key={e}>{e}</li>)}</ul>
              </>}
            </div>
          ) : null}
        </div>

        <div className="stack">
          {m ? <Brief f={f} s={s} m={m} /> : (
            <div className="bento stack">
              <p>Add your background first to see overlaps and a research brief.</p>
              <Link href="/onboarding" className="btn blue">Add background</Link>
            </div>
          )}
          <Link href="/people" className="muted" style={{ fontWeight: 600 }}>← Back to founders</Link>
        </div>
      </div>
    </Shell>
  );
}