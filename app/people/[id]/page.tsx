// // "use client";
// // import { useEffect, useState } from "react";
// // import Link from "next/link";
// // import Shell from "@/components/Shell";
// // import { founders, startupOf } from "@/lib/data";
// // import { daysSince, followUpDue } from "@/lib/followup";
// // import { fmtDay } from "@/lib/schedule";
// // import { getOutreach, LABEL, STATUSES, upsert, type Outreach, type Status } from "@/lib/store";

// // export default function Tracker() {
// //   const [items, setItems] = useState<Outreach[]>([]);
// //   const [checking, setChecking] = useState(false);
// //   const [note, setNote] = useState<{ ok: boolean; t: string } | null>(null);
// //   useEffect(() => { setItems(getOutreach()); }, []);
// //   const refresh = () => setItems(getOutreach());
// //   const move = (founderId: string, status: Status) => { upsert({ founderId, status }); refresh(); };

// //   async function checkReplies() {
// //     const open = getOutreach().filter((o) => o.status === "sent" || o.status === "followup");
// //     if (!open.length) { setNote({ ok: true, t: "Nothing to check yet. Send an email first." }); return; }
// //     setChecking(true); setNote(null);
// //     try {
// //       const r = await fetch("/api/replies", {
// //         method: "POST", headers: { "Content-Type": "application/json" },
// //         body: JSON.stringify({ items: open.map((o) => ({ founderId: o.founderId, subject: o.subject, email: founders.find((f) => f.id === o.founderId)?.email ?? null, since: o.sentAt ?? o.updatedAt })) }),
// //       });
// //       const j = await r.json();
// //       if (!j.ok) setNote({ ok: false, t: j.error });
// //       else {
// //         const seen = new Set<string>();
// //         (j.found as { founderId: string; at: number }[]).forEach((x) => { if (!seen.has(x.founderId)) { seen.add(x.founderId); upsert({ founderId: x.founderId, status: "replied", repliedAt: x.at }); } });
// //         refresh();
// //         setNote({ ok: true, t: seen.size ? `${seen.size} new ${seen.size > 1 ? "replies" : "reply"} found and moved to Replied.` : "No new replies yet." });
// //       }
// //     } catch { setNote({ ok: false, t: "Could not reach the server." }); }
// //     setChecking(false);
// //   }

// //   const contacted = items.filter((i) => i.status !== "drafted" && i.status !== "scheduled").length;
// //   const replies = items.filter((i) => i.status === "replied" || i.status === "meeting").length;
// //   const meetings = items.filter((i) => i.status === "meeting").length;
// //   const due = items.filter((i) => followUpDue(i)).length;
// //   const rate = contacted ? Math.round((replies / contacted) * 100) : 0;

// //   return (
// //     <Shell step={4} title="Outreach tracker" sub="Who you contacted, who replied, and what to do next.">
// //       {items.length === 0 ? (
// //         <div className="bento stack"><p>No outreach yet. Pick a founder and write your first email.</p><Link href="/people" className="btn blue">Find founders</Link></div>
// //       ) : (
// //         <>
// //           <div className="hrow" style={{ marginBottom: 16, flexWrap: "wrap" }}>
// //             <button type="button" className="btn blue sm" disabled={checking} onClick={checkReplies}>{checking ? "Checking inbox…" : "Check for replies"}</button>
// //             <span className="muted" style={{ fontSize: ".82rem" }}>Reads your inbox (sender, subject, date only). In test mode, reply to your own [TEST] email to try it.</span>
// //           </div>
// //           {note && <p className={note.ok ? "okmsg" : "err"} style={{ marginBottom: 14 }}>{note.t}</p>}
// //           <div className="stats4">
// //             <div className="stat"><b>{contacted}</b><span>Contacted</span></div>
// //             <div className="stat"><b>{rate}%</b><span>Reply rate</span></div>
// //             <div className="stat"><b>{meetings}</b><span>Meetings booked</span></div>
// //             <div className="stat"><b>{due}</b><span>Follow-ups due</span></div>
// //           </div>
// //           <div className="board">
// //             {STATUSES.map((s) => (
// //               <div className="colm" key={s}>
// //                 <h3 className="d cap">{LABEL[s]} · {items.filter((i) => i.status === s).length}</h3>
// //                 {items.filter((i) => i.status === s).map((o) => {
// //                   const f = founders.find((x) => x.id === o.founderId);
// //                   if (!f) return null;
// //                   const d = daysSince(o);
// //                   return (
// //                     <div className="bento kc" key={o.founderId}>
// //                       <b>{f.name}</b><small className="muted">{startupOf(f.startupId).name}</small>
// //                       {(s === "sent" || s === "followup") && <small className="muted">{d === 0 ? "Today" : `${d} day${d > 1 ? "s" : ""} ago`}{o.followups ? ` · ${o.followups} follow-up${o.followups > 1 ? "s" : ""}` : ""}</small>}
// //                       {s === "replied" && <small className="muted">Replied {o.repliedAt ? fmtDay(o.repliedAt) : ""}</small>}
// //                       {followUpDue(o) && <span className="badge warn">Follow-up due</span>}
// //                       <select className="inp" value={o.status} onChange={(e) => move(o.founderId, e.target.value as Status)}>{STATUSES.map((x) => <option key={x} value={x}>{LABEL[x]}</option>)}</select>
// //                       <input className="inp" placeholder="Add a note" defaultValue={o.note ?? ""} onBlur={(e) => upsert({ founderId: o.founderId, note: e.target.value })} />
// //                       {s === "replied" ? <Link href={`/compose/${f.id}?mode=reply`} className="btn blue sm">Draft reply</Link>
// //                         : followUpDue(o) ? <Link href={`/compose/${f.id}?mode=followup`} className="btn blue sm">Draft follow-up</Link>
// //                         : <Link href={`/compose/${f.id}`} className="muted">Open email</Link>}
// //                     </div>
// //                   );
// //                 })}
// //               </div>
// //             ))}
// //           </div>
// //         </>
// //       )}
// //     </Shell>
// //   );
// // }
// "use client";
// import { useEffect, useState } from "react";
// import Link from "next/link";
// import { useParams } from "next/navigation";
// import Shell from "@/components/Shell";
// import Brief from "@/components/Brief";
// import { founders, startupOf, saveFounder, saveStartup, type Signal } from "@/lib/data";
// import { matchOne, reasonText } from "@/lib/match";
// import { load } from "@/lib/store";
// import type { Profile } from "@/lib/extract";

// const initials = (n: string) => n.split(" ").map((w) => w[0]).join("").slice(0, 2);
// const csv = (s: string) => s.split(",").map((x) => x.trim()).filter(Boolean);
// const KINDS: Signal["kind"][] = ["funding", "launch", "hiring", "press"];

// export default function FounderPage() {
//   const { id } = useParams<{ id: string }>();
//   const f = founders.find((x) => x.id === id);
//   const [p, setP] = useState<Profile | null>(null);
//   const [ready, setReady] = useState(false);
//   const [, bump] = useState(0);
//   const [msg, setMsg] = useState("");

//   // founder form
//   const [role, setRole] = useState("");
//   const [city, setCity] = useState("");
//   const [edu, setEdu] = useState("");
//   const [comps, setComps] = useState("");
//   const [skills, setSkills] = useState("");
//   const [interests, setInterests] = useState("");
//   const [email, setEmail] = useState("");
//   const [linkedin, setLinkedin] = useState("");
//   // startup form
//   const [why, setWhy] = useState("");
//   const [about, setAbout] = useState("");
//   const [kind, setKind] = useState<Signal["kind"]>("launch");
//   const [sigText, setSigText] = useState("");
//   const [sigUrl, setSigUrl] = useState("");

//   useEffect(() => {
//     setP(load<Profile | null>("profile", null));
//     if (f) {
//       const s = startupOf(f.startupId);
//       setRole(f.role ?? ""); setCity(f.city ?? "");
//       setEdu(f.education.join(", ")); setComps(f.pastCompanies.join(", "));
//       setSkills(f.skills.join(", ")); setInterests(f.interests.join(", "));
//       setEmail(f.email ?? ""); setLinkedin(f.linkedin ?? "");
//       setWhy(s.why ?? ""); setAbout(s.about ?? "");
//       setKind(s.signal?.kind ?? "launch"); setSigText(s.signal?.text ?? ""); setSigUrl(s.signal?.url ?? "");
//     }
//     setReady(true);
//   }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

//   if (!f) return <Shell step={2} title="Founder not found"><Link href="/people" className="btn ink">Back to founders</Link></Shell>;
//   if (!ready) return <Shell step={2} title="Loading…"><span /></Shell>;

//   const s = startupOf(f.startupId);
//   const m = p ? matchOne(p, f) : null;

//   function saveFounderForm() {
//     const em = email.trim();
//     saveFounder(f!.id, {
//       role: role.trim(), city: city.trim(),
//       education: csv(edu), pastCompanies: csv(comps), skills: csv(skills), interests: csv(interests),
//       linkedin: linkedin.trim() || null,
//       email: em || null,
//       ...(em !== (f!.email ?? "") ? { emailStatus: em ? "manual" : "unknown", emailSource: em ? "added by you" : null } : {}),
//     });
//     bump((n) => n + 1); setMsg("Founder details saved.");
//   }
//   function saveStartupForm() {
//     const t = sigText.trim();
//     saveStartup(s.id, {
//       why: why.trim(), about: about.trim(),
//       signal: t ? { kind, text: t, url: sigUrl.trim() } : null,
//     });
//     bump((n) => n + 1); setMsg("Company details saved.");
//   }

//   return (
//     <Shell step={2} title={f.name} sub={`${f.role || "Founder"} at ${s.name}`}>
//       <div className="hd">
//         <span className="av lg">{initials(f.name)}</span>
//         <div style={{ flex: 1 }}>
//           <h3 className="d" style={{ fontSize: "1.3rem" }}>{f.name}</h3>
//           <small className="muted">{[f.role, s.name, f.city].filter(Boolean).join(" · ")}</small>
//         </div>
//         {m && <div className="mring big" style={{ ["--p" as string]: m.pct }} title={`${m.score} points`}><b>{m.pct}</b></div>}
//         <Link href={`/compose/${f.id}`} className="btn blue">Write email</Link>
//       </div>

//       {m && (
//         <div className="bento" style={{ marginBottom: 18 }}>
//           <p className="eyebrow">What you share</p>
//           <div className="tags">
//             {m.reasons.length
//               ? m.reasons.map((r) => <span key={r.type + r.value} className={`tg-${r.type}`}>{reasonText(r)}</span>)
//               : <span>No overlap yet. Add details below to find one.</span>}
//           </div>
//         </div>
//       )}

//       <div className="two">
//         <div className="stack">
//           <div className="bento">
//             <h3 className="d" style={{ marginBottom: 14 }}>About {f.name.split(" ")[0]}</h3>
//             <dl className="kv">
//               <dt>Role</dt><dd>{f.role || "Not added yet"}</dd>
//               <dt>City</dt><dd>{f.city || "Not added yet"}</dd>
//               <dt>Education</dt><dd>{f.education.length ? f.education.join(", ") : "Not added yet"}</dd>
//               <dt>Past companies</dt><dd>{f.pastCompanies.length ? f.pastCompanies.join(", ") : "Not added yet"}</dd>
//               <dt>Skills</dt><dd>{f.skills.length ? f.skills.join(", ") : "Not added yet"}</dd>
//               <dt>Interests</dt><dd>{f.interests.length ? f.interests.join(", ") : "Not added yet"}</dd>
//               <dt>Email</dt>
//               <dd>{f.email ?? "Not found yet"} {f.email && <span className={`badge ${f.emailStatus === "verified" ? "ok" : "warn"}`}>{f.emailStatus}</span>}</dd>
//             </dl>
//             <div className="links2" style={{ marginTop: 16 }}>
//               {f.linkedin && <a href={f.linkedin} target="_blank" rel="noreferrer">LinkedIn ↗</a>}
//               {f.twitter && <a href={f.twitter} target="_blank" rel="noreferrer">X / Twitter ↗</a>}
//               {f.sourceUrl && <a href={f.sourceUrl} target="_blank" rel="noreferrer">Source ↗</a>}
//               {s.website && <a href={s.website} target="_blank" rel="noreferrer">Website ↗</a>}
//             </div>
//           </div>

//           <div className="bento">
//             <h3 className="d" style={{ marginBottom: 14 }}>Edit founder details</h3>
//             <div className="fgrid">
//               <label className="lbl">Role<input className="inp" value={role} onChange={(e) => setRole(e.target.value)} /></label>
//               <label className="lbl">City<input className="inp" value={city} onChange={(e) => setCity(e.target.value)} /></label>
//               <label className="lbl full">Education (comma separated)<input className="inp" value={edu} onChange={(e) => setEdu(e.target.value)} placeholder="e.g. IIT Madras" /></label>
//               <label className="lbl full">Past companies (comma separated)<input className="inp" value={comps} onChange={(e) => setComps(e.target.value)} placeholder="e.g. Razorpay" /></label>
//               <label className="lbl">Skills<input className="inp" value={skills} onChange={(e) => setSkills(e.target.value)} /></label>
//               <label className="lbl">Interests<input className="inp" value={interests} onChange={(e) => setInterests(e.target.value)} /></label>
//               <label className="lbl">Email<input className="inp" type="email" value={email} onChange={(e) => setEmail(e.target.value)} /></label>
//               <label className="lbl">LinkedIn URL<input className="inp" value={linkedin} onChange={(e) => setLinkedin(e.target.value)} /></label>
//             </div>
//             <div className="row2" style={{ marginTop: 14 }}>
//               <button type="button" className="btn blue sm" onClick={saveFounderForm}>Save founder</button>
//             </div>
//           </div>

//           <div className="bento">
//             <h3 className="d" style={{ marginBottom: 14 }}>Edit {s.name} details</h3>
//             <div className="fgrid">
//               <label className="lbl full">Why this company (your notes)<textarea className="inp" rows={2} value={why} onChange={(e) => setWhy(e.target.value)} /></label>
//               <label className="lbl full">About<textarea className="inp" rows={2} value={about} onChange={(e) => setAbout(e.target.value)} /></label>
//               <label className="lbl">Recent event type
//                 <select className="inp" value={kind} onChange={(e) => setKind(e.target.value as Signal["kind"])}>
//                   {KINDS.map((k) => <option key={k} value={k}>{k}</option>)}
//                 </select>
//               </label>
//               <label className="lbl">Source URL<input className="inp" value={sigUrl} onChange={(e) => setSigUrl(e.target.value)} placeholder="Link to the news" /></label>
//               <label className="lbl full">Recent event (one line, from public news)<input className="inp" value={sigText} onChange={(e) => setSigText(e.target.value)} placeholder="e.g. their Series A announcement" /></label>
//             </div>
//             <div className="row2" style={{ marginTop: 14 }}>
//               <button type="button" className="btn blue sm" onClick={saveStartupForm}>Save company</button>
//             </div>
//           </div>
//           {msg && <p className="okmsg">{msg}</p>}
//         </div>

//         <div className="stack">
//           {m ? <Brief f={f} s={s} m={m} /> : (
//             <div className="bento stack">
//               <p>Add your background first to see overlaps and a research brief.</p>
//               <Link href="/onboarding" className="btn blue">Add background</Link>
//             </div>
//           )}
//           <Link href="/people" className="muted" style={{ fontWeight: 600 }}>← Back to founders</Link>
//         </div>
//       </div>
//     </Shell>
//   );
// }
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