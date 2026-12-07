import Link from "next/link";
import type { ReactNode } from "react";

const STEPS = ["Background", "Founders", "Review email", "Track"];

export default function Shell({ title, sub, step, children }: { title?: string; sub?: string; step?: number; children: ReactNode }) {
  return (
    <div className="appbg">
      <div className="wrap">
        <nav className="nav glass">
          <Link href="/" className="d" style={{ fontSize: "1.3rem" }}>proofr<span className="serif">reach</span></Link>
          <div className="links"><Link href="/onboarding">Profile</Link><Link href="/people">People</Link><Link href="/messages">Messages</Link><Link href="/tracker">Tracker</Link><Link href="/meetings">Meetings</Link></div>
          <Link href="/people" className="btn ink sm">Find founders</Link>
        </nav>
      </div>
      <main className="page">
        {step && (
          <ol className="steps">
            {STEPS.map((s, i) => (
              <li key={s} className={i + 1 === step ? "on" : i + 1 < step ? "done" : ""}><span>{i + 1 < step ? "✓" : i + 1}</span>{s}</li>
            ))}
          </ol>
        )}
        {title && <h1 className="d pt">{title}</h1>}
        {sub && <p className="psub">{sub}</p>}
        {children}
      </main>
    </div>
  );
}