type Reason = { type: string; value: string };

// Same startup ko hamesha same subject mile, alag startups ko alag
const hash = (s: string) => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
const pick = <T,>(arr: T[], seed: string) => arr[hash(seed) % arr.length];
const clip = (s: string, n = 70) => (s.length > n ? s.slice(0, n - 1).trimEnd() + "…" : s);

export function makeSubject(opts: {
  myName: string;
  startup: string;
  reasons?: Reason[];
  hook?: string;
  founderFirst?: string;
}): string {
  const { myName, startup, reasons = [], hook, founderFirst } = opts;
  const by = (t: string) => reasons.find((r) => r.type === t)?.value;
  const college = by("college");
  const company = by("company");
  const city = by("city");
  const skill = by("skill");

  const c: string[] = [];

  if (college) c.push(
    `Fellow ${college} here, curious about ${startup}`,
    `${college} → ${startup}: a quick hello`,
    `${myName} (${college}) on ${startup}`,
  );
  if (company) c.push(
    `${company} to ${startup}: a quick question`,
    `Saw the ${company} link, wanted to reach out`,
  );
  if (hook && hook.trim().length > 6) c.push(
    `${startup}: ${hook.trim().replace(/[.!?]+$/, "")}`.slice(0, 70),
  );
  if (skill) c.push(
    `${skill} intern interested in ${startup}`,
    `Can I help ${startup} with ${skill}?`,
  );
  if (city) c.push(`${city} student, curious about ${startup}`);

  // Fallbacks (jab koi overlap na mile)
  c.push(
    `Internship at ${startup}? ${myName} here`,
    `Quick note on ${startup} from ${myName}`,
    `${founderFirst ? founderFirst + ", " : ""}a student who likes what ${startup} is building`,
  );

  return clip(pick(c, startup + myName));
}