// import type { Match } from "./match";
// import type { Profile } from "./extract";

// export type Tone = "friendly" | "formal" | "short";
// type Extra = { hook?: string };

// const list = (a: string[]) => (a.length <= 1 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1]);
// const seedOf = (s: string) => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) | 0, 7);
// const pick = (a: string[], seed: string) => a[Math.abs(seedOf(seed)) % a.length];
// // "Built a tool." -> "built a tool"
// const clean = (s: string) => { const t = s.trim().replace(/[.\s]+$/, ""); return t ? t[0].toLowerCase() + t.slice(1) : ""; };

// const SIGNAL = {
//   funding: (t: string) => `Congratulations on ${t}.`,
//   launch: (t: string) => `I came across ${t}.`,
//   hiring: (t: string) => `I noticed you’re hiring ${t}.`,
//   press: (t: string) => `I read ${t}.`,
// };

// // Every sentence comes from: shared facts in BOTH profiles, a company event you added with a source,
// // the one thing YOU typed about the company, or your own proof of work and offers. Nothing is invented.
// export function buildEmail(p: Profile, m: Match, tone: Tone = "friendly", extra: Extra = {}) {
//   const name = m.startup.name;
//   const first = m.founder.name.split(" ")[0];
//   const sector = m.startup.sector;
//   const by = (t: string) => m.reasons.filter((r) => r.type === t).map((r) => r.value);
//   const [col, com, city, interest, skill] = [by("college"), by("company"), by("city"), by("interest"), by("skill")];

//   const s: string[] = [];
//   if (col.length) s.push(`I noticed we both studied at ${list(col)}`);
//   if (com.length) s.push(`I also worked at ${list(com)}`);
//   if (city.length) s.push(`I’m also based in ${city[0]}`);
//   if (s.length < 2 && interest.length) s.push(`I share your interest in ${list(interest.slice(0, 2))}`);
//   if (s.length < 2 && skill.length) s.push(`We also overlap on ${list(skill.slice(0, 3))}`);
//   const overlap = s.length ? s.slice(0, 2).join(". ") + "." : "";

//   const sig = m.startup.signal;
//   const sigLine = sig?.text && SIGNAL[sig.kind] ? SIGNAL[sig.kind](sig.text) : "";
//   const hook = clean(extra.hook ?? "");
//   const company = hook
//     ? `What caught my attention at ${name} is ${hook}.`
//     : sigLine || (sector ? `I’ve been following ${name} and what you’re building in ${sector}.` : `I’ve been following what ${name} is building.`);
//   const intro = [overlap, company].filter(Boolean).join(" ");

//   const proofs = (p.proof ?? []).map(clean).filter(Boolean);
//   const proofLine = proofs[0] ? `Recently, I ${proofs[0]}${proofs[1] ? `, and I also ${proofs[1]}` : ""}.` : "";
//   const skillsLine = p.skills.length ? `I work mostly with ${list(p.skills.slice(0, 3))}.` : "";
//   const me = [`I’m ${p.name}.`, skillsLine, proofLine].filter(Boolean).join(" ");

//   const offers = (p.offers ?? []).slice(0, 3);
//   const value = offers.length ? `I think I can help ${name} by ${list(offers)}.` : "";

//   const q = pick(["Would you be open to a 15-minute chat this week?", "Do you have 15 minutes for a quick call this week?", "Would a short 15-minute chat sometime this week work for you?"], m.founder.id);
//   const ask = proofs[0] ? `${q} I’m happy to share a short demo of my work.` : q;
//   const close = tone === "formal" ? "Warm regards" : pick(["Best", "Thanks", "Best regards"], m.founder.id + "c");
//   const greet = tone === "formal" ? `Dear ${first},` : `Hi ${first},`;
//   const tail = `${close},\n${p.name}`;

//   const withOffer = `${p.name} <> ${name}: ${offers[0] ?? ""}`;
//   const subject = offers[0] && withOffer.length <= 60 ? withOffer : `${p.name} <> ${name}`;

//   const paras = tone === "short"
//     ? [greet, intro, [proofLine, value].filter(Boolean).join(" "), ask, tail]
//     : [greet, intro, me, [value, p.goal].filter(Boolean).join(" "), ask, tail];
//   return { subject, body: paras.filter(Boolean).join("\n\n") };
// }

import type { Match } from "./match";
import type { Profile } from "./extract";

export type Tone = "friendly" | "formal" | "short";
type Extra = { hook?: string };

const list = (a: string[]) => (a.length <= 1 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1]);
const seedOf = (s: string) => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) | 0, 7);
const pick = (a: string[], seed: string) => a[Math.abs(seedOf(seed)) % a.length];
// "Built a tool." -> "built a tool"
const clean = (s: string) => { const t = s.trim().replace(/[.\s]+$/, ""); return t ? t[0].toLowerCase() + t.slice(1) : ""; };
const clip = (s: string, n: number) => (s.length > n ? s.slice(0, n - 1).trimEnd() + "…" : s);

const SIGNAL = {
  funding: (t: string) => `Congratulations on ${t}.`,
  launch: (t: string) => `I came across ${t}.`,
  hiring: (t: string) => `I noticed you’re hiring ${t}.`,
  press: (t: string) => `I read ${t}.`,
};

// Subject lines: har startup ke liye alag, sirf real overlaps / tumhari apni typed cheezon se.
// Same startup ko hamesha same subject milta hai (rewrite pe random nahi badlega).
function makeSubject(o: {
  me: string; startup: string; tone: Tone; hook: string; offer?: string;
  col: string[]; com: string[]; city: string[]; skill: string[];
}) {
  const { me, startup, tone, hook, offer, col, com, city, skill } = o;
  const c: string[] = [];

  if (col.length) c.push(
    `Fellow ${col[0]} alum, curious about ${startup}`,
    `${col[0]} to ${startup}: a quick hello from ${me}`,
  );
  if (com.length) c.push(
    `${com[0]} to ${startup}: a quick question`,
    `Also ex-${com[0]}, curious about ${startup}`,
  );
  if (hook) c.push(`${startup}: ${hook}`);
  if (offer) c.push(`${me} <> ${startup}: ${offer}`);
  if (skill.length) c.push(`Can I help ${startup} with ${skill[0]}?`);
  if (city.length) c.push(`Also in ${city[0]}, curious about ${startup}`);

  // Fallbacks jab koi overlap na mile
  c.push(
    `Quick note on ${startup} from ${me}`,
    `${me} <> ${startup}`,
    `A question about ${startup}`,
  );

  if (tone === "formal") return clip(`Introduction: ${me} and ${startup}`, 60);
  if (tone === "short") return clip(pick(c, startup), 45);
  return clip(pick(c, startup + me), 60);
}

// Every sentence comes from: shared facts in BOTH profiles, a company event you added with a source,
// the one thing YOU typed about the company, or your own proof of work and offers. Nothing is invented.
export function buildEmail(p: Profile, m: Match, tone: Tone = "friendly", extra: Extra = {}) {
  const name = m.startup.name;
  const first = m.founder.name.split(" ")[0];
  const sector = m.startup.sector;
  const by = (t: string) => m.reasons.filter((r) => r.type === t).map((r) => r.value);
  const [col, com, city, interest, skill] = [by("college"), by("company"), by("city"), by("interest"), by("skill")];

  const s: string[] = [];
  if (col.length) s.push(`I noticed we both studied at ${list(col)}`);
  if (com.length) s.push(`I also worked at ${list(com)}`);
  if (city.length) s.push(`I’m also based in ${city[0]}`);
  if (s.length < 2 && interest.length) s.push(`I share your interest in ${list(interest.slice(0, 2))}`);
  if (s.length < 2 && skill.length) s.push(`We also overlap on ${list(skill.slice(0, 3))}`);
  const overlap = s.length ? s.slice(0, 2).join(". ") + "." : "";

  const sig = m.startup.signal;
  const sigLine = sig?.text && SIGNAL[sig.kind] ? SIGNAL[sig.kind](sig.text) : "";
  const hook = clean(extra.hook ?? "");
  const company = hook
    ? `What caught my attention at ${name} is ${hook}.`
    : sigLine || (sector ? `I’ve been following ${name} and what you’re building in ${sector}.` : `I’ve been following what ${name} is building.`);
  const intro = [overlap, company].filter(Boolean).join(" ");

  const proofs = (p.proof ?? []).map(clean).filter(Boolean);
  const proofLine = proofs[0] ? `Recently, I ${proofs[0]}${proofs[1] ? `, and I also ${proofs[1]}` : ""}.` : "";
  const skillsLine = p.skills.length ? `I work mostly with ${list(p.skills.slice(0, 3))}.` : "";
  const me = [`I’m ${p.name}.`, skillsLine, proofLine].filter(Boolean).join(" ");

  const offers = (p.offers ?? []).slice(0, 3);
  const value = offers.length ? `I think I can help ${name} by ${list(offers)}.` : "";

  const q = pick(["Would you be open to a 15-minute chat this week?", "Do you have 15 minutes for a quick call this week?", "Would a short 15-minute chat sometime this week work for you?"], m.founder.id);
  const ask = proofs[0] ? `${q} I’m happy to share a short demo of my work.` : q;
  const close = tone === "formal" ? "Warm regards" : pick(["Best", "Thanks", "Best regards"], m.founder.id + "c");
  const greet = tone === "formal" ? `Dear ${first},` : `Hi ${first},`;
  const tail = `${close},\n${p.name}`;

  const subject = makeSubject({
    me: p.name, startup: name, tone, hook,
    offer: offers[0], col, com, city, skill,
  });

  const paras = tone === "short"
    ? [greet, intro, [proofLine, value].filter(Boolean).join(" "), ask, tail]
    : [greet, intro, me, [value, p.goal].filter(Boolean).join(" "), ask, tail];
  return { subject, body: paras.filter(Boolean).join("\n\n") };
}