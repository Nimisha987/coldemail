import startupsJson from "@/data/startups.json";
import foundersJson from "@/data/founders.json";
import detailsJson from "@/data/details.json";
import emailsJson from "@/data/emails.json";
import { load, save } from "./store";

export type Signal = { kind: "funding" | "launch" | "hiring" | "press"; text: string; url: string; date?: string };

export type Startup = {
  id: string; name: string; domain: string; website: string; careersUrl: string | null; linkedin: string | null;
  sector: string; stage: string; city: string; why: string; sourceUrl: string;
  about?: string; founded?: string; teamSize?: string; funding?: string; signal?: Signal | null;
};

export type Founder = {
  id: string; name: string; role: string; startupId: string; city: string;
  education: string[]; pastCompanies: string[]; skills: string[]; interests: string[];
  sourceUrl: string; linkedin: string | null; twitter: string | null;
  email: string | null; emailStatus: string; emailSource: string | null;
  experience?: { role: string; org: string; period?: string }[];
  eduDetail?: string[];
};

// Layer 1: data/details.json + data/emails.json (files). Layer 2: edits inside the app (browser).
type Details = { startups?: Record<string, Partial<Startup>>; founders?: Record<string, Partial<Founder>> };
const d = detailsJson as unknown as Details;
const em = emailsJson as unknown as Record<string, string>;

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const asArray = <T,>(x: unknown): T[] => (Array.isArray(x) ? (x as T[]) : []);

// founders.json agar { founders: { "Name": {...} } } shape mein ho to usse bhi padh lo
const asMap = (x: unknown): Record<string, Partial<Founder>> => {
  if (x && typeof x === "object" && !Array.isArray(x)) {
    const f = (x as { founders?: unknown }).founders;
    if (f && typeof f === "object" && !Array.isArray(f)) return f as Record<string, Partial<Founder>>;
  }
  return {};
};

export const startups: Startup[] = asArray<Startup>(startupsJson).map((s) => ({
  ...s,
  ...(d.startups?.[s.name] ?? {}),
}));

function ensureStartup(org: string): string {
  const hit = startups.find((s) => s.name.toLowerCase() === org.toLowerCase());
  if (hit) return hit.id;
  const id = slug(org) || "unknown";
  if (!startups.some((s) => s.id === id)) {
    startups.push({
      id, name: org, domain: "", website: "", careersUrl: null, linkedin: null,
      sector: "", stage: "", city: "", why: "", sourceUrl: "",
    });
  }
  return id;
}

const detailMap: Record<string, Partial<Founder>> = { ...asMap(foundersJson), ...(d.founders ?? {}) };
const baseFounders = asArray<Founder>(foundersJson);
const known = new Set(baseFounders.map((f) => f.name));

// Missing fields ko defaults do, taaki kahin undefined crash na ho
const fill = (f: Partial<Founder> & { name: string }): Founder =>
  ({
    id: slug(f.name), role: "", startupId: "", city: "",
    education: [], pastCompanies: [], skills: [], interests: [],
    sourceUrl: "", linkedin: null, twitter: null,
    email: null, emailStatus: "unknown", emailSource: null,
    ...f,
  }) as Founder;

const withEmail = (f: Founder): Founder => {
  const e = em[f.name];
  return e ? { ...f, email: e, emailStatus: f.emailStatus === "verified" ? "verified" : "manual", emailSource: "your sheet" } : f;
};

const extraFounders: Founder[] = Object.entries(detailMap)
  .filter(([name]) => !known.has(name))
  .map(([name, det]) => {
    const exp = det.experience ?? [];
    const isFounder = (e: { role: string }) => /founder|ceo|cto|cpo|coo/i.test(e.role);
    const main =
      exp.find((e) => isFounder(e) && /present/i.test(e.period ?? "")) ?? exp.find(isFounder) ?? exp[0];
    return withEmail(
      fill({
        name,
        role: main?.role ?? "Founder",
        startupId: ensureStartup(main?.org ?? name),
        ...det,
      }),
    );
  });

export const founders: Founder[] = [
  ...baseFounders.map((f) => withEmail(fill({ ...f, ...(detailMap[f.name] ?? {}) }))),
  ...extraFounders,
];

export const startupOf = (id: string): Startup =>
  startups.find((s) => s.id === id) ??
  ({
    id, name: "Unknown startup", domain: "", website: "", careersUrl: null, linkedin: null,
    sector: "", stage: "", city: "", why: "", sourceUrl: "",
  } as Startup);

type Ov = { founders: Record<string, Partial<Founder>>; startups: Record<string, Partial<Startup>> };
const OV = "overrides";
const readOv = () => load<Ov>(OV, { founders: {}, startups: {} });

export function applyOverrides() {
  if (typeof window === "undefined") return;
  const o = readOv();
  founders.forEach((f) => Object.assign(f, o.founders?.[f.id] ?? {}));
  startups.forEach((s) => Object.assign(s, o.startups?.[s.id] ?? {}));
}
export function saveFounder(id: string, patch: Partial<Founder>) {
  const o = readOv();
  o.founders = { ...o.founders, [id]: { ...(o.founders?.[id] ?? {}), ...patch } };
  save(OV, o); applyOverrides();
}
export function saveStartup(id: string, patch: Partial<Startup>) {
  const o = readOv();
  o.startups = { ...o.startups, [id]: { ...(o.startups?.[id] ?? {}), ...patch } };
  save(OV, o); applyOverrides();
}
applyOverrides();