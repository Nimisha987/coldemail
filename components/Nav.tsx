import Link from "next/link";

export default function Nav() {
  return (
    <nav className="nav glass">
      <Link href="/" className="d" style={{ fontSize: "1.3rem" }}>proofr<span className="serif">reach</span></Link>
      <div className="links"><a href="#features">Features</a><a href="#steps">How it works</a><a href="#faq">FAQ</a></div>
      <Link href="/onboarding" className="btn ink sm">Get started</Link>
    </nav>
  );
}