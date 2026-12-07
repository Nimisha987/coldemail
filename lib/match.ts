import { founders, startupOf, type Founder, type Startup } from "./data";
import type { Profile } from "./extract";

export const WEIGHTS = { college: 40, company: 30, city: 10, skill: 8, interest: 6 };
const ov = (a: string[], b: string[]) => a.filter((x) => b.some((y) => y.toLowerCase() === x.toLowerCase()));
const esc = (t: string) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export type Reason = { type: keyof typeof WEIGHTS; value: string };
export type Fit = { label: string; points: number };
export type Match = { founder: Founder; startup: Startup; score: number; pct: number; reasons: Reason[]; fit: Fit[]; hasData: boolean };

// True when we know at least something about this founder or their company.
const hasData = (f: Founder, s: Startup) =>
  f.education.length + f.pastCompanies.length + f.skills.length + f.interests.length > 0 || !!(s.sector || s.about || s.why || s.city);

// Company fit: does their work touch your skills/interests, are they in your city, are they hiring.
function fitOf(p: Profile, s: Startup): Fit[] {
  const out: Fit[] = [];
  const text = `${s.sector} ${s.about ?? ""} ${s.why}`;
  const hit = [...p.skills, ...p.interests, ...(p.offers ?? [])]
    .map((t) => t.trim())
    .filter((t) => t.length >= 2 && t.split(" ").length <= 2)
    .find((t) => new RegExp(`\\b${esc(t)}\\b`, "i").test(text));
  if (hit) out.push({ label: `Their work touches ${hit}`, points: 10 });
  if (p.city && s.city && p.city.toLowerCase() === s.city.toLowerCase()) out.push({ label: `Company is in ${s.city}`, points: 10 });
  if (s.signal?.kind === "hiring") out.push({ label: "Hiring right now", points: 8 });
  else if (s.careersUrl) out.push({ label: "Has a careers page", points: 4 });
  return out;
}

export function matchOne(p: Profile, f: Founder): Match {
  const s = startupOf(f.startupId);
  const reasons: Reason[] = [
    ...ov(p.education, f.education).map((value) => ({ type: "college" as const, value })),
    ...ov(p.pastCompanies, f.pastCompanies).map((value) => ({ type: "company" as const, value })),
    ...(p.city && p.city.toLowerCase() === f.city.toLowerCase() ? [{ type: "city" as const, value: f.city }] : []),
    ...ov(p.skills, f.skills).map((value) => ({ type: "skill" as const, value })),
    ...ov(p.interests, f.interests).map((value) => ({ type: "interest" as const, value })),
  ];
  const fit = fitOf(p, s);
  const score = reasons.reduce((a, r) => a + WEIGHTS[r.type], 0) + fit.reduce((a, x) => a + x.points, 0);
  return { founder: f, startup: s, score, pct: Math.min(100, Math.round((score / 90) * 100)), reasons, fit, hasData: hasData(f, s) };
}

// Ties are broken by who you can actually reach (has an email), then by name, so the order is never random.
export const rankAll = (p: Profile) =>
  founders.map((f) => matchOne(p, f)).sort((a, b) =>
    b.score - a.score || (b.founder.email ? 1 : 0) - (a.founder.email ? 1 : 0) || a.founder.name.localeCompare(b.founder.name));

export const reasonText = (r: Reason) =>
  ({ college: `Both studied at ${r.value}`, company: `Both worked at ${r.value}`, city: `Both in ${r.value}`, skill: `Shared skill: ${r.value}`, interest: `Shared interest: ${r.value}` })[r.type];