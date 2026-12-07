import Link from "next/link";
import type { ReactNode } from "react";
import { CountUp, Typewriter, Spotlight } from "./Client";

const D1 = "M 40 560 A 660 520 0 0 1 1360 560";
const D2 = "M 150 560 A 550 430 0 0 1 1250 560";
const feats = [["◎", "Parse your CV", "Facts, not guesses"], ["✦", "Rank founders", "By real overlap"], ["✉", "Draft from facts", "No invented lines"], ["↻", "Track replies", "One simple board"]];

function Arc() {
  return (
    <div className="arc" aria-hidden="true">
      <div className="ring" />
      <svg viewBox="0 0 1400 560" preserveAspectRatio="xMidYMax slice">
        <path d={D1} fill="none" stroke="rgba(106,75,255,.4)" strokeWidth="1.2" />
        <path d={D2} fill="none" stroke="rgba(106,75,255,.3)" strokeWidth="1.2" strokeDasharray="3 8" />
        <circle r="7" className="node"><animateMotion dur="11s" repeatCount="indefinite" path={D1} /></circle>
        <circle r="5" className="node"><animateMotion dur="15s" begin="-6s" repeatCount="indefinite" path={D1} /></circle>
        <circle r="5" className="node"><animateMotion dur="9s" begin="-3s" repeatCount="indefinite" path={D2} /></circle>
        <circle r="4" className="node"><animateMotion dur="13s" begin="-9s" repeatCount="indefinite" path={D2} /></circle>
      </svg>
    </div>
  );
}

const rows = [
  ["Asha Rao", "AR", "ExampleFin", 92, "Both IIT Madras, ex-Razorpay", "Replied", "g"],
  ["Karan Mehta", "KM", "Payloop", 81, "Ex-Flipkart, payments", "Sent", "b"],
  ["Neha Iyer", "NI", "Stackly", 74, "Both Bengaluru, Python", "Drafted", "s"],
  ["Rohan Das", "RD", "Gridly", 66, "Shared interest: chess", "Drafted", "s"],
] as const;

export default function Hero({ nav }: { nav: ReactNode }) {
  return (
    <header className="hero">
      <Spotlight />
      <Arc />
      <div className="wrap">
        {nav}
        <div className="hero-in">
          <div className="glass pill"><span className="dot" />150+ Indian startups, founders mapped</div>
          <h1 className="d">Cold emails to founders that <span className="serif">sound like you</span></h1>
          <p className="sub">Upload your CV. We rank the startup founders you share the most with and draft a short email from real, checkable facts.</p>
          <div className="ctas">
            <Link href="/onboarding" className="btn blue">Start your outreach →</Link>
            <Link href="/people" className="btn ink">See sample matches</Link>
            <span className="badge5"><b>5</b><span>signals<br />matched</span></span>
          </div>
          <div className="fi-row">
            {feats.map(([i, t, d]) => (
              <div className="fi" key={t}><span className="fi-ic">{i}</span><div><b>{t}</b><small>{d}</small></div></div>
            ))}
          </div>
          <span className="chip" style={{ ["--r" as string]: "-8deg", left: "1%", top: 330 }}>#IIT Madras</span>
          <span className="chip" style={{ ["--r" as string]: "6deg", left: "10%", top: 410 }}>#Ex-Razorpay</span>
          <span className="chip" style={{ ["--r" as string]: "7deg", right: "2%", top: 330 }}>#Fintech</span>
          <span className="chip" style={{ ["--r" as string]: "-5deg", right: "11%", top: 415 }}>#Bengaluru</span>
        </div>
      </div>

      <div className="stage">
        <div className="app">
          <aside className="side"><b className="d">proofr</b><div className="on">People</div><div>Profile</div><div>Emails</div><div>Tracker</div></aside>
          <div className="main">
            <h3 className="d">Good morning, Priya</h3><small>48 founders match your background</small>
            <div className="tiles">
              <div className="tile hl"><small>Matches</small><b><CountUp to={48} /></b></div>
              <div className="tile"><small>Drafted</small><b><CountUp to={12} /></b></div>
              <div className="tile"><small>Replies</small><b><CountUp to={3} /></b></div>
            </div>
            <div className="tr h"><span>Founder</span><span>Match</span><span>Why relevant</span><span>Status</span></div>
            {rows.map(([n, a, c, m, w, s, k], i) => (
              <div className="tr rowin" key={n} style={{ animationDelay: `${0.8 + i * 0.12}s` }}>
                <span className="who"><span className="av">{a}</span><span>{n}<br /><small style={{ color: "var(--muted)", fontWeight: 500 }}>{c}</small></span></span>
                <span className="bar"><i style={{ width: `${m}%` }} /></span>
                <span>{w}</span>
                <span className={`st ${k}`}>{s}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="glass float l">
          <small>Draft for Asha</small>
          <Typewriter />
          <span className="btn blue sm" style={{ marginTop: 12 }}>Send test to me</span>
        </div>
        <div className="glass float r">
          <small>New reply</small>
          <p style={{ marginTop: 8, fontWeight: 700 }}>Asha Rao</p>
          <p>“Happy to chat. Does Thursday 4pm work?”</p>
        </div>
      </div>
      <div className="stripes" />
    </header>
  );
}