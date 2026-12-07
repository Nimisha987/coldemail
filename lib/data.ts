import startupsJson from "@/data/startups.json";
import foundersJson from "@/data/founders.json";
import detailsJson from "@/data/details.json";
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

// Layer 1: data/details.json (files). Layer 2: edits you make inside the app (browser). Both sit on top of the base JSON.
type Details = { startups?: Record<string, Partial<Startup>>; founders?: Record<string, Partial<Founder>> };
const d = detailsJson as Details;
const asArray = <T,>(x: unknown): T[] => (Array.isArray(x) ? (x as T[]) : []);
const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export const startups: Startup[] = asArray<Startup>(startupsJson).map((s) => ({
  ...s,
  ...(d.startups?.[s.name] ?? {}),
}));

const baseFounders = asArray<Founder>(foundersJson);
const known = new Set(baseFounders.map((f) => f.name));

// details.json mein jo founders hain par founders.json mein nahi, unke liye record banao
const extraFounders: Founder[] = Object.entries(d.founders ?? {})
  .filter(([name]) => !known.has(name))
  .map(([name, det]) => {
    const exp = det.experience ?? [];
    const main = exp.find((e) => /founder|ceo|cto|cpo|coo/i.test(e.role)) ?? exp[0];
    const startupId = slug(main?.org ?? name);
    if (!startups.some((s) => s.id === startupId)) {
      startups.push({
        id: startupId, name: main?.org ?? name, domain: "", website: "", careersUrl: null,
        linkedin: null, sector: "", stage: "", city: "", why: "", sourceUrl: "",
      });
    }
    return {
      id: slug(name), name, role: main?.role ?? "Founder", startupId, city: "",
      education: [], pastCompanies: [], skills: [], interests: [],
      sourceUrl: "", linkedin: null, twitter: null,
      email: null, emailStatus: "unknown", emailSource: null,
      ...det,
    } as Founder;
  });

export const founders: Founder[] = [
  ...baseFounders.map((f) => ({ ...f, ...(d.founders?.[f.name] ?? {}) })),
  ...extraFounders,
];
export const startupOf = (id: string): Startup =>
  startups.find((s) => s.id === id) ??
  ({
    id, name: "Unknown startup", domain: "", website: "", careersUrl: null, linkedin: null,
    sector: "", stage: "", why: "", sourceUrl: "",
  } as Startup);

// export const startupOf = (id: string) => startups.find((s) => s.id === id)!;
// export const startups: Startup[] = (startupsJson as Startup[]).map((s) => ({ ...s, ...(d.startups?.[s.name] ?? {}) }));
// export const founders: Founder[] = (foundersJson as Founder[]).map((f) => ({ ...f, ...(d.founders?.[f.name] ?? {}) }));
// export const startupOf = (id: string) => startups.find((s) => s.id === id)!;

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