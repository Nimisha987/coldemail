import type { Outreach } from "./store";
import type { Match } from "./match";
import type { Profile } from "./extract";

// A short, polite answer once a founder has replied. Proposes times; you edit before sending.
export function buildReplyBack(p: Profile, m: Match, o: Outreach) {
  const first = m.founder.name.split(" ")[0];
  const subject = o.subject.startsWith("Re:") ? o.subject : `Re: ${o.subject}`;
  const body = `Hi ${first},\n\nThank you for getting back to me. Would Tuesday or Thursday this week work for a 15-minute call? I’m flexible on timing and happy to work around your schedule.\n\nBest,\n${p.name}`;
  return { subject, body };
}