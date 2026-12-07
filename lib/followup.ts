import type { Outreach } from "./store";
import type { Match } from "./match";
import type { Profile } from "./extract";

export const DAY = 86400000;
export const FOLLOW_AFTER_DAYS = 3;
export const daysSince = (o: Outreach, now = Date.now()) => Math.floor((now - (o.sentAt ?? o.updatedAt)) / DAY);
export const followUpDue = (o: Outreach, now = Date.now()) =>
  (o.status === "sent" || o.status === "followup") && (o.followups ?? 0) < 2 && daysSince(o, now) >= FOLLOW_AFTER_DAYS;

export function buildFollowUp(p: Profile, m: Match, o: Outreach) {
  const first = m.founder.name.split(" ")[0];
  const n = (o.followups ?? 0) + 1;
  const subject = o.subject.startsWith("Re:") ? o.subject : `Re: ${o.subject}`;
  const body = n === 1
    ? `Hi ${first},\n\nJust bringing my note to the top of your inbox in case it got buried.\n\nI’d still love a quick 15-minute chat about ${m.startup.name} whenever it suits you.\n\nBest,\n${p.name}`
    : `Hi ${first},\n\nI know inboxes get busy, so this will be my last note. If ${m.startup.name} is open to a short chat now or later, I’d be glad to share more about my work.\n\nThanks for your time either way.\n\nBest,\n${p.name}`;
  return { subject, body, n };
}