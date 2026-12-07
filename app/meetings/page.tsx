// "use client";
// import { useEffect, useState } from "react";
// import Link from "next/link";
// import Shell from "@/components/Shell";
// import { founders, startupOf } from "@/lib/data";
// import { fmtDay, fmtTime, startOfDay } from "@/lib/schedule";
// import { getOutreach, upsert, type Outreach } from "@/lib/store";

// const DOW = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

// export default function Meetings() {
//   const [items, setItems] = useState<Outreach[]>([]);
//   const [view, setView] = useState<"month" | "list">("month");
//   const [cur, setCur] = useState(() => new Date(new Date().getFullYear(), new Date().getMonth(), 1));
//   const [who, setWho] = useState("");
//   const [when, setWhen] = useState("");
//   const refresh = () => setItems(getOutreach());
//   useEffect(() => { refresh(); }, []);

//   const meetings = items.filter((o) => o.meetingAt).sort((a, b) => (a.meetingAt ?? 0) - (b.meetingAt ?? 0));
//   const pool = items.filter((o) => o.status !== "drafted" && o.status !== "scheduled");
//   const first = cur.getDay();
//   const cells = Array.from({ length: 42 }, (_, k) => new Date(cur.getFullYear(), cur.getMonth(), 1 - first + k));
//   const today = startOfDay(new Date()).getTime();
//   const nameOf = (id: string) => founders.find((x) => x.id === id)?.name ?? "Founder";

//   function add() {
//     if (!who || !when) return;
//     upsert({ founderId: who, status: "meeting", meetingAt: new Date(when).getTime() });
//     setWho(""); setWhen(""); refresh();
//   }

//   return (
//     <Shell step={4} title="Meetings" sub="Calls you have booked from your outreach.">
//       <div className="bento" style={{ marginBottom: 18 }}>
//         <div className="hookrow" style={{ flexWrap: "wrap" }}>
//           <select className="inp" value={who} onChange={(e) => setWho(e.target.value)} style={{ maxWidth: 260 }}>
//             <option value="">Choose a founder you contacted</option>
//             {pool.map((o) => <option key={o.founderId} value={o.founderId}>{nameOf(o.founderId)}</option>)}
//           </select>
//           <input className="inp" type="datetime-local" value={when} onChange={(e) => setWhen(e.target.value)} style={{ maxWidth: 240 }} />
//           <button type="button" className="btn blue sm" disabled={!who || !when} onClick={add}>Add meeting</button>
//         </div>
//         {pool.length === 0 && <p className="muted" style={{ marginTop: 10, fontSize: ".85rem" }}>Send an email first. Founders you contacted show up here.</p>}
//       </div>

//       <div className="hrow" style={{ justifyContent: "space-between", marginBottom: 14, flexWrap: "wrap" }}>
//         <span className="tone"><button type="button" className={view === "month" ? "on" : ""} onClick={() => setView("month")}>Month</button><button type="button" className={view === "list" ? "on" : ""} onClick={() => setView("list")}>List</button></span>
//         {view === "month" && (
//           <div className="hrow">
//             <button type="button" className="btn ghost sm" onClick={() => setCur(new Date(cur.getFullYear(), cur.getMonth() - 1, 1))}>‹</button>
//             <b style={{ minWidth: 130, textAlign: "center" }}>{cur.toLocaleDateString("en-IN", { month: "long", year: "numeric" })}</b>
//             <button type="button" className="btn ghost sm" onClick={() => setCur(new Date(cur.getFullYear(), cur.getMonth() + 1, 1))}>›</button>
//             <button type="button" className="btn ghost sm" onClick={() => setCur(new Date(new Date().getFullYear(), new Date().getMonth(), 1))}>Today</button>
//           </div>
//         )}
//       </div>

//       {view === "month" ? (
//         <div className="cal">
//           {DOW.map((d) => <div className="dow" key={d}>{d}</div>)}
//           {cells.map((d) => {
//             const ms = meetings.filter((o) => startOfDay(new Date(o.meetingAt!)).getTime() === d.getTime());
//             return (
//               <div key={d.getTime()} className={`cell ${d.getMonth() !== cur.getMonth() ? "out" : ""} ${d.getTime() === today ? "today" : ""}`}>
//                 <span className="dn">{d.getDate()}</span>
//                 {ms.map((o) => <Link key={o.founderId} href={`/people/${o.founderId}`} className="pill2">{fmtTime(o.meetingAt!)} {nameOf(o.founderId)}</Link>)}
//               </div>
//             );
//           })}
//         </div>
//       ) : (
//         <div className="stack">
//           {meetings.length === 0 && <div className="bento">No meetings yet.</div>}
//           {meetings.map((o) => (
//             <div className="bento obrow" key={o.founderId}>
//               <div style={{ flex: 1 }}><b>{nameOf(o.founderId)}</b> <small className="muted">· {startupOf(founders.find((x) => x.id === o.founderId)!.startupId).name}</small></div>
//               <span className="badge ok">{fmtDay(o.meetingAt!)}, {fmtTime(o.meetingAt!)}</span>
//               <Link href={`/people/${o.founderId}`} className="muted">Profile</Link>
//             </div>
//           ))}
//         </div>
//       )}
//     </Shell>
//   );
// }
"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import Shell from "@/components/Shell";
import { founders, startupOf } from "@/lib/data";
import { fmtDay, fmtTime, startOfDay } from "@/lib/schedule";
import { getOutreach, upsert, type Outreach } from "@/lib/store";
import { useMounted } from "@/lib/useMounted";

const DOW = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const pad = (n: number) => String(n).padStart(2, "0");
const ymd = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parseYmd = (s: string) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };

// Google Calendar prefilled event link (30 min call), no API key needed
const gcal = (title: string, at: number) => {
  const f = (t: number) => new Date(t).toISOString().replace(/[-:]|\.\d{3}/g, "");
  return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(title)}&dates=${f(at)}/${f(at + 30 * 60000)}&details=${encodeURIComponent("Call booked via proofreach")}`;
};

function MeetingsInner() {
  const [items, setItems] = useState<Outreach[]>([]);
  const [view, setView] = useState<"month" | "list">("month");
  const [cur, setCur] = useState(() => new Date(new Date().getFullYear(), new Date().getMonth(), 1));
  const [who, setWho] = useState("");
  const [day, setDay] = useState("");        // "YYYY-MM-DD"
  const [time, setTime] = useState("10:00"); // "HH:mm"
  const refresh = () => setItems(getOutreach());
  useEffect(() => { refresh(); }, []);

  const meetings = items.filter((o) => o.meetingAt).sort((a, b) => (a.meetingAt ?? 0) - (b.meetingAt ?? 0));
  const booked = new Set(meetings.map((o) => o.founderId));
  const pool = founders.filter((x) => !booked.has(x.id));
  const first = cur.getDay();
  const cells = Array.from({ length: 42 }, (_, k) => new Date(cur.getFullYear(), cur.getMonth(), 1 - first + k));
  const today = startOfDay(new Date()).getTime();
  const selected = day ? parseYmd(day).getTime() : null;
  const nameOf = (id: string) => founders.find((x) => x.id === id)?.name ?? "Founder";
  const titleOf = (id: string) => {
    const x = founders.find((y) => y.id === id);
    return `Call with ${x?.name ?? "founder"}${x ? ` (${startupOf(x.startupId).name})` : ""}`;
  };

  // Calendar cell click -> input updates, and jump month if needed
  function pickDay(d: Date) {
    setDay(ymd(d));
    if (d.getMonth() !== cur.getMonth() || d.getFullYear() !== cur.getFullYear()) {
      setCur(new Date(d.getFullYear(), d.getMonth(), 1));
    }
  }

  // Input change -> calendar jumps to that month and highlights the day
  function onDayInput(v: string) {
    setDay(v);
    if (v) {
      const d = parseYmd(v);
      if (!isNaN(d.getTime())) setCur(new Date(d.getFullYear(), d.getMonth(), 1));
      setView("month");
    }
  }

  function add() {
    if (!who || !day) return;
    upsert({ founderId: who, status: "meeting", meetingAt: new Date(`${day}T${time || "10:00"}`).getTime() });
    setWho(""); setDay(""); setTime("10:00"); refresh();
  }

  return (
    <Shell step={4} title="Meetings" sub="Calls you have booked from your outreach.">
      <div className="bento" style={{ marginBottom: 18 }}>
        <div className="hookrow" style={{ flexWrap: "wrap" }}>
          <select className="inp" value={who} onChange={(e) => setWho(e.target.value)} style={{ maxWidth: 260 }}>
            <option value="">Choose a founder</option>
            {pool.map((x) => <option key={x.id} value={x.id}>{x.name} · {startupOf(x.startupId).name}</option>)}
          </select>
          <input className="inp" type="date" value={day} onChange={(e) => onDayInput(e.target.value)} style={{ maxWidth: 180 }} />
          <input className="inp" type="time" value={time} onChange={(e) => setTime(e.target.value)} style={{ maxWidth: 130 }} />
          <button type="button" className="btn blue sm" disabled={!who || !day} onClick={add}>Add meeting</button>
        </div>
        <p className="muted" style={{ marginTop: 10, fontSize: ".82rem" }}>
          {day ? `Selected: ${fmtDay(parseYmd(day))}, ${time}` : "Pick a founder, then click a day in the calendar or choose a date above."}
        </p>
      </div>

      <div className="hrow" style={{ justifyContent: "space-between", marginBottom: 14, flexWrap: "wrap" }}>
        <span className="tone"><button type="button" className={view === "month" ? "on" : ""} onClick={() => setView("month")}>Month</button><button type="button" className={view === "list" ? "on" : ""} onClick={() => setView("list")}>List</button></span>
        {view === "month" && (
          <div className="hrow">
            <button type="button" className="btn ghost sm" onClick={() => setCur(new Date(cur.getFullYear(), cur.getMonth() - 1, 1))}>‹</button>
            <b style={{ minWidth: 130, textAlign: "center" }}>{cur.toLocaleDateString("en-IN", { month: "long", year: "numeric" })}</b>
            <button type="button" className="btn ghost sm" onClick={() => setCur(new Date(cur.getFullYear(), cur.getMonth() + 1, 1))}>›</button>
            <button type="button" className="btn ghost sm" onClick={() => setCur(new Date(new Date().getFullYear(), new Date().getMonth(), 1))}>Today</button>
          </div>
        )}
      </div>

      {view === "month" ? (
        <div className="cal">
          {DOW.map((d) => <div className="dow" key={d}>{d}</div>)}
          {cells.map((d) => {
            const t = d.getTime();
            const ms = meetings.filter((o) => startOfDay(new Date(o.meetingAt!)).getTime() === t);
            return (
              <div
                key={t}
                role="button"
                tabIndex={0}
                onClick={() => pickDay(d)}
                onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pickDay(d); } }}
                className={`cell ${d.getMonth() !== cur.getMonth() ? "out" : ""} ${t === today ? "today" : ""} ${t === selected ? "sel" : ""}`}
              >
                <span className="dn">{d.getDate()}</span>
                {t === selected && who && <span className="pill2 preview">{time} {nameOf(who)}</span>}
                {ms.map((o) => (
                  <Link key={o.founderId} href={`/people/${o.founderId}`} className="pill2" onClick={(e) => e.stopPropagation()}>
                    {fmtTime(o.meetingAt!)} {nameOf(o.founderId)}
                  </Link>
                ))}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="stack">
          {meetings.length === 0 && <div className="bento">No meetings yet.</div>}
          {meetings.map((o) => {
            const x = founders.find((y) => y.id === o.founderId);
            return (
              <div className="bento obrow" key={o.founderId}>
                <div style={{ flex: 1 }}><b>{nameOf(o.founderId)}</b> <small className="muted">· {x ? startupOf(x.startupId).name : ""}</small></div>
                <span className="badge ok">{fmtDay(o.meetingAt!)}, {fmtTime(o.meetingAt!)}</span>
                <a className="btn ghost sm" href={gcal(titleOf(o.founderId), o.meetingAt!)} target="_blank" rel="noreferrer">Add to Calendar</a>
                <Link href={`/people/${o.founderId}`} className="muted">Profile</Link>
              </div>
            );
          })}
        </div>
      )}
    </Shell>
  );
}

export default function Meetings() {
  const mounted = useMounted();
  if (!mounted) {
    return (
      <Shell step={4} title="Meetings" sub="Calls you have booked from your outreach.">
        <div className="bento">Loading…</div>
      </Shell>
    );
  }
  return <MeetingsInner />;
}