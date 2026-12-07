import type { Founder, Startup } from "@/lib/data";
import { reasonText, type Match } from "@/lib/match";

// Research brief built only from data in the database. Nothing is generated or guessed.
export default function Brief({ f, s, m }: { f: Founder; s: Startup; m: Match }) {
  const top = m.reasons.find((r) => r.type === "college" || r.type === "company");
  const sig = s.signal;
  const angle = top
    ? `Lead with the strongest overlap: ${reasonText(top)}.`
    : sig?.text ? "Open with the company update, then connect it to your work."
    : "Keep it short. Lead with your most relevant skill and one clear ask.";
  return (
    <div className="bento">
      <h3 className="d" style={{ marginBottom: 14 }}>Research brief</h3>
      <div className="bf">
        <div><b>Who</b>{[f.role || "Founder", s.name].join(" at ")}{f.city ? ` · ${f.city}` : ""}</div>
        <div><b>Company</b>{s.why || "No notes added yet."}</div>
        <div><b>Recent event</b>{sig?.text ? <>{sig.text} {sig.url && <a href={sig.url} target="_blank" rel="noreferrer" className="muted">source ↗</a>}</> : "None added. Add one from public news to personalise the email."}</div>
        <div><b>Suggested angle</b>{angle}</div>
      </div>
    </div>
  );
}