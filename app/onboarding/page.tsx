"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Shell from "@/components/Shell";
import Picker from "@/components/Picker";
import { extractFacts, type Profile } from "@/lib/extract";
import { SKILLS, INTERESTS, CITIES, OFFERS, EDUCATION, COMPANIES } from "@/lib/options";
import { load, save } from "@/lib/store";

const csv = (s: string) => s.split(",").map((x) => x.trim()).filter(Boolean);
const lines = (s: string) => s.split("\n").map((x) => x.trim()).filter(Boolean);
type F = { education: string; pastCompanies: string; skills: string[]; interests: string[]; city: string; offers: string[]; proof: string };

export default function Onboarding() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [goal, setGoal] = useState("I’m looking for an internship where I can build and ship real product.");
  const [text, setText] = useState("");
  const [f, setF] = useState<F | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  // If you already saved a profile, open it for editing.
  useEffect(() => {
    const s = load<Profile | null>("profile", null);
    if (!s) return;
    setName(s.name); setGoal(s.goal);
    setF({ education: s.education.join(", "), pastCompanies: s.pastCompanies.join(", "), skills: s.skills, interests: s.interests, city: s.city, offers: s.offers ?? [], proof: (s.proof ?? []).join("\n") });
  }, []);

  async function onFile(file: File) {
    setErr(""); setBusy(true);
    try {
      if (file.type === "application/pdf") {
        const pdfjs = await import("pdfjs-dist");
        pdfjs.GlobalWorkerOptions.workerSrc = `https://cdn.jsdelivr.net/npm/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;
        const pdf = await pdfjs.getDocument({ data: await file.arrayBuffer() }).promise;
        let out = "";
        for (let i = 1; i <= pdf.numPages; i++) {
          const c = await (await pdf.getPage(i)).getTextContent();
          out += c.items.map((it) => ("str" in it ? it.str + (it.hasEOL ? "\n" : " ") : "")).join("") + "\n\n";
        }
        setText(out);
      } else setText(await file.text());
    } catch { setErr("Could not read that file. Paste your CV text below instead."); }
    setBusy(false);
  }

  function extract() {
    const x = extractFacts(text);
    setF({ education: x.education.join(", "), pastCompanies: x.pastCompanies.join(", "), skills: x.skills, interests: x.interests, city: x.city, offers: f?.offers ?? [], proof: f?.proof ?? "" });
  }

  function go() {
    if (!f || !name.trim()) { setErr("Add your name and extract your facts first."); return; }
    save("profile", { name: name.trim(), goal, education: csv(f.education), pastCompanies: csv(f.pastCompanies), skills: f.skills, interests: f.interests, city: f.city.trim(), offers: f.offers, proof: lines(f.proof) });
    router.push("/people");
  }

  return (
    <Shell step={1} title="Add your background" sub="Upload your CV or paste it. We pull out the facts, you correct them, then we match founders.">
      <div className="bento stack">
        <label className="lbl">Your name<input className="inp" value={name} onChange={(e) => setName(e.target.value)} placeholder="Priya Sharma" /></label>
        <label className="lbl">What you’re looking for<textarea className="inp" rows={2} value={goal} onChange={(e) => setGoal(e.target.value)} /></label>
        <label className="lbl">CV (PDF or .txt)<input className="inp" type="file" accept=".pdf,.txt" onChange={(e) => e.target.files?.[0] && onFile(e.target.files[0])} /></label>
        <label className="lbl">{text ? "Text we read from your CV (you can edit it)" : "…or paste your CV text"}
          <textarea className="inp cvtext" rows={10} value={text} onChange={(e) => setText(e.target.value)} placeholder="Education, experience, skills…" /></label>
        {err && <p className="err">{err}</p>}
        <button className="btn blue" disabled={busy || !text.trim()} onClick={extract}>{busy ? "Reading…" : "Extract my facts"}</button>
      </div>

      {f && (
        <div className="bento stack" style={{ marginTop: 18 }}>
          <h3 className="d">Your profile</h3>
          <p className="psub" style={{ margin: 0 }}>Pick from the lists or type your own. Only these facts are used to match and write.</p>

          <Picker label="Education" options={EDUCATION} value={csv(f.education)} onChange={(v) => setF({ ...f, education: v.join(", ") })} placeholder="Select or type your college" />
          <Picker label="Past companies" options={COMPANIES} value={csv(f.pastCompanies)} onChange={(v) => setF({ ...f, pastCompanies: v.join(", ") })} placeholder="Select or type a company" />
          <Picker label="Skills" options={SKILLS} value={f.skills} onChange={(v) => setF({ ...f, skills: v })} placeholder="Select or type your skills" />
          <Picker label="Interests" options={INTERESTS} value={f.interests} onChange={(v) => setF({ ...f, interests: v })} placeholder="Select or type your interests" />
          <Picker label="City" multi={false} options={CITIES} value={f.city ? [f.city] : []} onChange={(v) => setF({ ...f, city: v[0] ?? "" })} placeholder="Select or type your city" />

          <h3 className="d" style={{ marginTop: 10 }}>What you bring</h3>
          <p className="psub" style={{ margin: 0 }}>This is what makes the email sound experienced. Only write what is true.</p>
          <Picker label="What can you do for a startup? (the first 3 are used)" options={OFFERS} value={f.offers} onChange={(v) => setF({ ...f, offers: v })} placeholder="Pick or type what you can help with" />
          <label className="lbl">Proof of work (one per line, start with a verb)
            <textarea className="inp" rows={3} value={f.proof} onChange={(e) => setF({ ...f, proof: e.target.value })} placeholder={"built a cold-email tool that ranks founders and drafts emails from shared facts\nshipped a React app used by 200 students"} /></label>
          <button className="btn ink" onClick={go}>Save and find my founders →</button>
        </div>
      )}
    </Shell>
  );
}