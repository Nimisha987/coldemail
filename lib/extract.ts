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

const uniq = (a: string[]) => [...new Set(a)];
// Vocabulary comes from the founder database, so anything we can match is detectable in a CV.
const V = {
  education: uniq([...founders.flatMap((f) => f.education), "IIIT Hyderabad", "VIT", "NIT Warangal"]),
  pastCompanies: uniq([...founders.flatMap((f) => f.pastCompanies), "Infosys", "TCS"]),
  skills: uniq([...founders.flatMap((f) => f.skills), "typescript", "java"]),
  interests: uniq(founders.flatMap((f) => f.interests)),
  cities: uniq([...founders.map((f) => f.city), "Chennai"]),
};
const hits = (t: string, list: string[]) => list.filter((k) => t.toLowerCase().includes(k.toLowerCase()));

export function extractFacts(text: string): Facts {
  return {
    education: hits(text, V.education),
    pastCompanies: hits(text, V.pastCompanies),
    skills: hits(text, V.skills),
    interests: hits(text, V.interests),
    city: hits(text, V.cities)[0] ?? "",
  };
}