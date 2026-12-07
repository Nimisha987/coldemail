import type { Match } from "./match";
import type { Profile } from "./extract";

export type Check = { level: "good" | "warn" | "bad"; text: string };
const SPAM = ["free", "guarantee", "act now", "limited time", "click here", "100%", "urgent", "buy now", "winner"];
const has = (t: string, w: string) => t.toLowerCase().includes(w.toLowerCase());

export function checkEmail(subject: string, body: string, m: Match, p: Profile) {
  const c: Check[] = [];
  const add = (level: Check["level"], text: string) => c.push({ level, text });
  const words = body.trim() ? body.trim().split(/\s+/).length : 0;
  const first = m.founder.name.split(" ")[0];

  if (!subject.trim()) add("bad", "Subject is empty");
  else if (subject.length > 60) add("warn", `Subject is ${subject.length} characters. Keep it under 60`);
  else add("good", "Subject is short and clear");

  if (words < 50) add("warn", `Only ${words} words. A bit more context helps`);
  else if (words > 120) add("warn", `${words} words. Under 120 gets more replies`);
  else add("good", `Good length (${words} words)`);

  if (/\[[^\]]*\]|\{[^}]*\}|undefined|null|TODO/i.test(body + subject)) add("bad", "Looks like a placeholder or leftover text is still in the email");
  else if (/\bin\s*[.,]| {2,}/.test(body)) add("warn", "There may be a missing word or a double space");
  else add("good", "No placeholders or gaps");

  if (!body.includes(first)) add("warn", `The email doesn’t greet ${first} by name`);
  else add("good", `Greets ${first} by name`);

  if (m.reasons.some((r) => has(body, r.value))) add("good", "Mentions something you share with them");
  else add("warn", m.reasons.length ? "Doesn’t mention what you share. Add one shared fact" : "No shared facts exist yet. Mention your most relevant work instead");

  const mine = [...p.education, ...p.pastCompanies].map((x) => x.toLowerCase());
  const claimed = [...m.founder.education, ...m.founder.pastCompanies].filter((v) => has(body, v) && !mine.includes(v.toLowerCase()));
  if (claimed.length) add("bad", `Mentions ${claimed.join(", ")}, which isn’t in your profile. Remove it unless it’s true`);
  else add("good", "No unverified claims about you");

  const q = (body.match(/\?/g) ?? []).length;
  if (q === 1) add("good", "One clear ask");
  else add("warn", q === 0 ? "No clear ask. End with one small question" : "Too many questions. Keep one ask");

  const spam = SPAM.filter((w) => has(body + " " + subject, w));
  if (spam.length) add("warn", `Spam-like words: ${spam.join(", ")}`);
  else add("good", "No spam-like words");

  if (!m.founder.email) add("warn", "No email address for this founder yet");
  else if (m.founder.emailStatus === "verified") add("good", "Email address is verified");
  else if (m.founder.emailStatus === "catch_all") add("warn", "Domain accepts any address, so delivery can’t be confirmed");
  else add("warn", "Email address is not verified yet");

  const score = Math.round((c.filter((x) => x.level === "good").length / c.length) * 100);
  return { score, checks: c };
}