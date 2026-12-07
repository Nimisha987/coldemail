import { founders } from "./data";

export type Facts = { education: string[]; pastCompanies: string[]; skills: string[]; interests: string[]; city: string };
export type Profile = Facts & {
  name: string;
  goal: string;
  proof?: string[];
  offers?: string[];
  gradYear?: string;
  availFrom?: string;
  availTo?: string;
};

const uniq = (a: string[]) => [...new Set(a.filter(Boolean))];
const norm = (s: string) => s.replace(/\s+/g, " ").trim();

// Vocabulary from the founder database, so anything we can MATCH is detectable in a CV.
const V = {
  education: uniq([...founders.flatMap((f) => f.education), "IIIT Hyderabad", "VIT", "NIT Warangal"]),
  pastCompanies: uniq([...founders.flatMap((f) => f.pastCompanies), "Infosys", "TCS"]),
  skills: uniq([...founders.flatMap((f) => f.skills), "typescript", "java"]),
  interests: uniq(founders.flatMap((f) => f.interests)),
  cities: uniq([...founders.map((f) => f.city), "Chennai"]),
};

// Extra skills worth detecting even if no founder lists them.
const MORE_SKILLS = [
  "python", "java", "javascript", "typescript", "c++", "sql", "react", "next.js", "node.js", "fastapi", "flask", "django",
  "docker", "aws", "git", "linux", "bash", "mongodb", "postgresql", "mysql", "supabase", "firebase", "tailwind",
  "machine learning", "deep learning", "nlp", "computer vision", "llm", "rag", "langchain", "langgraph", "numpy", "pandas",
  "scikit-learn", "tensorflow", "pytorch", "power bi", "excel", "data analytics", "html", "css", "rest api", "figma",
];
const SKILL_LABEL: Record<string, string> = {
  "next.js": "Next.js", "node.js": "Node.js", "fastapi": "FastAPI", "aws": "AWS", "sql": "SQL", "nlp": "NLP", "llm": "LLM",
  "rag": "RAG", "html": "HTML", "css": "CSS", "c++": "C++", "mysql": "MySQL", "postgresql": "PostgreSQL", "mongodb": "MongoDB",
  "numpy": "NumPy", "pandas": "Pandas", "scikit-learn": "scikit-learn", "pytorch": "PyTorch", "tensorflow": "TensorFlow",
  "rest api": "REST APIs", "power bi": "Power BI", "langchain": "LangChain", "langgraph": "LangGraph",
};
const tidy = (s: string) => SKILL_LABEL[s.toLowerCase()] ?? s;

const has = (t: string, k: string) => {
  const esc = k.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`(^|[^a-z0-9])${esc}([^a-z0-9]|$)`, "i").test(t);
};
const hits = (t: string, list: string[]) => list.filter((k) => has(t, k));

export function extractFacts(text: string): Facts {
  return {
    education: hits(text, V.education),
    pastCompanies: hits(text, V.pastCompanies),
    skills: hits(text, V.skills),
    interests: hits(text, V.interests),
    city: hits(text, V.cities)[0] ?? "",
  };
}

const VERBS = /^(built|developed|designed|created|implemented|deployed|engineered|automated|led|launched|integrated|trained|optimized|optimised|improved|reduced|analyzed|analysed|architected|shipped|wrote|founded|managed|researched|fine-tuned|migrated)\b/i;
const ROLE = /(intern|engineer|developer|analyst|associate|trainee|researcher|consultant|scientist|designer|founder|manager|lead)/i;
const DATE = /((jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s*)?(19|20)\d{2}/i;

// "AIML Intern | MakeWithUs, Trivandrum | May 2026 – Jul 2026" -> "MakeWithUs"
function companyFrom(line: string): string {
  const at = line.match(/\bat\s+([A-Z][A-Za-z0-9&.\-]*(?:\s+[A-Z][A-Za-z0-9&.\-]*){0,3})/);
  if (at) return at[1].trim();
  const parts = line.split(/\s*[|–—@,]\s*/).map((s) => s.replace(/\(.*?\)/g, "").trim()).filter(Boolean);
  return parts.find((s) => !ROLE.test(s) && !DATE.test(s) && /^[A-Z]/.test(s) && s.length > 2 && s.length < 40 && !/remote|present|onsite|hybrid/i.test(s)) ?? "";
}

// Best-effort profile from CV text. Only returns what it actually found; never guesses.
export function extractProfile(raw: string): Partial<Profile> {
  const lines = raw
    .replace(/[•●▪◦]/g, "\n")
    .split(/\r?\n/)
    .flatMap((l) => (l.length > 140 ? l.split(/\s{2,}/) : [l]))
    .map(norm)
    .filter(Boolean);
  const text = lines.join("\n");
  const out: Partial<Profile> = {};

  // Name: first short line made only of letters (2 to 4 words), not a section heading
  const nameLine = lines.slice(0, 6).find((l) => /^[A-Za-z][A-Za-z.'-]*(\s+[A-Za-z][A-Za-z.'-]*){1,3}$/.test(l) && !/resume|curriculum|vitae|profile|summary/i.test(l));
  if (nameLine) out.name = nameLine.split(" ").map((w) => w[0].toUpperCase() + w.slice(1).toLowerCase()).join(" ");

  // Education: vocabulary plus any short line naming a college or university
  const eduLines = lines
    .filter((l) => /(university|institute|college|\biit\b|\bnit\b|\biiit\b|school of|group of institutions)/i.test(l) && l.length < 110)
    .map((l) => l
      .replace(/\s*\(?\b(19|20)\d{2}\b.*$/, "")
      .replace(/\s*[|·–—-]\s*(b\.?tech|m\.?tech|bachelor|master|bca|mca|b\.?e\b|b\.?sc|m\.?sc).*$/i, "")
      .replace(/,\s*[A-Za-z ]+$/, "")
      .trim())
    .filter((l) => l.length > 3);
  const education = uniq([...hits(text, V.education), ...eduLines.slice(0, 2)]);
  if (education.length) out.education = education;

  // Graduation year: "B.Tech ... 2024 – 2028" anywhere in the text
  const g = text.match(/(?:b\.?\s?tech|bachelor|b\.?e\b|bca|b\.?sc)[\s\S]{0,160}?(20\d{2})\s*(?:[-–—]|to)\s*(20\d{2}|present)/i);
  if (g) out.gradYear = /^\d{4}$/.test(g[2]) ? g[2] : String(Number(g[1]) + 4);

  // Companies: vocabulary plus names pulled from role lines
  const fromRoles = lines.filter((l) => ROLE.test(l) && l.length < 130).map(companyFrom).filter(Boolean);
  const companies = uniq([...hits(text, V.pastCompanies), ...fromRoles]).filter((c) => !education.includes(c));
  if (companies.length) out.pastCompanies = companies.slice(0, 5);

  // Skills: database words plus the common-skills list
  const skills = uniq([...hits(text, V.skills), ...hits(text, MORE_SKILLS).map(tidy)]);
  if (skills.length) out.skills = skills.slice(0, 12);

  const f = extractFacts(text);
  if (f.interests.length) out.interests = f.interests;
  if (f.city) out.city = f.city;

  // Proof of work: bullets starting with an action verb. Keep the first 3.
  const proof = lines
    .filter((l) => VERBS.test(l) && l.length > 25 && l.length < 160)
    .map((l) => l.replace(/[.\s]+$/, ""))
    .map((l) => l[0].toLowerCase() + l.slice(1));
  if (proof.length) out.proof = uniq(proof).slice(0, 3);

  return out;
}

// Merge: keep what the user already typed, fill only the empty fields from the CV.
export function mergeProfile(cur: Partial<Profile>, found: Partial<Profile>): Partial<Profile> {
  const next: Record<string, unknown> = { ...cur };
  for (const [k, v] of Object.entries(found)) {
    const old = next[k];
    const empty = old == null || old === "" || (Array.isArray(old) && old.length === 0);
    if (empty && v != null && !(Array.isArray(v) && v.length === 0)) next[k] = v;
  }
  return next as Partial<Profile>;
}