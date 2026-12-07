import { CountUp } from "./Client";

const startups = ["Razorpay", "Zepto", "Cred", "Groww", "Meesho", "Slice", "Jar", "Sarvam AI", "Atlan", "Postman", "Rapido", "Cult.fit"];

export function Marquee() {
  return (
    <div className="mq">
      <p>A sample of startups in the database</p>
      <div className="mtrack" aria-hidden="true">
        {[...startups, ...startups].map((s, i) => (
          <span key={i}>
            <i className="mdot">{s[0]}</i>
            {s}
          </span>
        ))}
      </div>
    </div>
  );
}

export function Stats() {
  return (
    <div className="wrap"><div className="stats">
      <div className="stat"><b><CountUp to={150} suffix="+" /></b><span>Indian startups mapped</span></div>
      <div className="stat"><b><CountUp to={5} /></b><span>Signals used to match you</span></div>
      <div className="stat"><b><CountUp to={0} /></b><span>Invented facts in any email</span></div>
      <div className="stat"><b>₹0</b><span>To run, no paid API keys</span></div>
    </div></div>
  );
}

export function Compare() {
  return (
    <section className="sec"><div className="wrap">
      <h2 className="d">Founders delete generic emails in <span className="serif">two seconds</span></h2>
      <p className="lead">They get dozens a week. The ones that get replies prove they did the homework.</p>
      <div className="two">
        <div className="cmp bad">
          <h3 className="d">The email everyone sends</h3>
          <div className="mailx">{"Hi,\n\nI’m a student passionate about startups and would love to learn more about opportunities at your company. Please let me know if you have any openings.\n\nThanks"}</div>
          <ul><li>Nothing shared with the founder</li><li>Could be sent to any company</li><li>No clear ask</li></ul>
        </div>
        <div className="cmp good">
          <h3 className="d">The Proofr email</h3>
          <div className="mailx">Hi Asha,{"\n\n"}I noticed we both studied at <mark>IIT Madras</mark>. I spent two years on payments at <mark>Razorpay</mark> and love what ExampleFin’s building.{"\n\n"}Open to a 15-minute chat this week?</div>
          <ul><li>Two real overlaps, both checkable</li><li>Specific to this founder</li><li>One small, easy ask</li></ul>
        </div>
      </div>
    </div></section>
  );
}

const signals = [["Same college", 40], ["Same past company", 30], ["Same city", 10], ["Shared skills", 8], ["Shared interests", 6]] as const;

export function Signals() {
  return (
    <section className="sec"><div className="wrap">
      <h2 className="d">A match score you can <span className="serif">read</span></h2>
      <p className="lead">No black box. Every point comes from a fact you can see, and the same facts write your email.</p>
      <div className="sig">
        {signals.map(([n, w]) => (
          <div key={n}><span>{n}</span><span className="bar"><i style={{ width: `${(w / 40) * 100}%` }} /></span><em>+{w}</em></div>
        ))}
      </div>
    </div></section>
  );
}