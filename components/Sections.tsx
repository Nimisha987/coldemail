import Link from "next/link";

const features = [
  ["1", "Find the right founders", "A ranked list from our India startup database, with the exact reason each person is relevant.", [40, 60, 90, 55, 70], false],
  ["2", "Write from real facts", "Every email line comes from something you and the founder truly share. No invented flattery.", [50, 65, 100, 60, 45], true],
  ["3", "Know who replied", "Drafted, sent, replied, follow-up. Move each founder across one simple board.", [30, 45, 60, 85, 95], false],
] as const;

const steps = [
  ["Add your background", "Upload a CV. Fix any wrong fact before we use it.", "CV.pdf → IIT Madras · Razorpay · Python"],
  ["Pick your founders", "Open a profile, see their story, choose who to write to.", "Asha Rao · 92% match"],
  ["Review and test-send", "Edit the draft, send it to yourself, track the rest.", "Subject: Priya <> ExampleFin"],
];

const faqs = [
  ["Does this email real founders?", "No. While you build and test, every send goes to your own inbox. Nothing reaches a real founder."],
  ["How are founder emails checked?", "We check the domain’s mail records, probe the address and detect catch-all domains. Each address is marked verified, risky or unknown."],
  ["Is my CV stored?", "Your CV is read in your browser. Only the extracted facts you confirm are used to match and write."],
  ["Does it cost anything?", "No. It runs on open-source tools and free tiers, with no paid API keys."],
];

export function Features() {
  return (
    <section className="sec" id="features"><div className="wrap">
      <h2 className="d">Everything you need to reach the <span className="serif">right</span> founder</h2>
      <p className="lead">From a CV to a sent email, without the generic template.</p>
      <div className="grid3">
        {features.map(([n, t, d, v, hi]) => (
          <div key={t} className={`fc ${hi ? "hi" : ""}`}>
            <span className="ico">{n}</span><h3 className="d">{t}</h3><p>{d}</p>
            <div className="viz">{v.map((h, i) => <i key={i} className={h === Math.max(...v) ? "p" : ""} style={{ height: `${h}%` }} />)}</div>
          </div>
        ))}
      </div>
    </div></section>
  );
}

export function Steps() {
  return (
    <section className="sec" id="steps"><div className="wrap">
      <h2 className="d">Get started in <span className="serif">three</span> easy steps</h2>
      <div className="grid3">
        {steps.map(([t, d, p], i) => (
          <div key={t} className="step">
            <div className="pv">{p}</div>
            <h3 className="d">{i + 1}. {t}</h3><p>{d}</p>
          </div>
        ))}
      </div>
    </div></section>
  );
}

export function Faq() {
  return (
    <section className="sec" id="faq"><div className="wrap">
      <h2 className="d">Frequently asked <span className="serif">questions</span></h2>
      <div className="faq">
        {faqs.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
      </div>
    </div></section>
  );
}

export function Cta() {
  return (
    <section className="cta">
      <h2 className="d">Your next job is one good <span className="serif">email</span> away</h2>
      <div className="ctas"><Link href="/onboarding" className="btn ink">Add your background →</Link></div>
    </section>
  );
}