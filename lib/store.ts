export type Status = "drafted" | "scheduled" | "sent" | "followup" | "replied" | "meeting";
export type Outreach = {
  founderId: string; subject: string; body: string; status: Status; updatedAt: number;
  sentAt?: number; scheduledAt?: number; repliedAt?: number; meetingAt?: number; followups?: number; note?: string;
};
export const STATUSES: Status[] = ["drafted", "scheduled", "sent", "followup", "replied", "meeting"];
export const LABEL: Record<Status, string> = { drafted: "Drafted", scheduled: "Scheduled", sent: "Sent", followup: "Follow-up sent", replied: "Replied", meeting: "Meeting booked" };

export function load<T>(k: string, d: T): T {
  try { const v = localStorage.getItem(k); return v ? (JSON.parse(v) as T) : d; } catch { return d; }
}
export function save(k: string, v: unknown) {
  try { localStorage.setItem(k, JSON.stringify(v)); } catch {}
}
export const getOutreach = () => load<Outreach[]>("outreach", []);
export const removeOutreach = (founderId: string) => save("outreach", getOutreach().filter((o) => o.founderId !== founderId));

export function upsert(o: Partial<Outreach> & { founderId: string }): Outreach {
  const all = getOutreach();
  const i = all.findIndex((x) => x.founderId === o.founderId);
  const base: Outreach = i >= 0
    ? all[i]
    : { founderId: o.founderId, subject: "", body: "", status: "drafted", updatedAt: Date.now() };
  const next: Outreach = { ...base, ...o, updatedAt: Date.now() };
  if (next.status !== "drafted" && next.status !== "scheduled" && !next.sentAt) next.sentAt = Date.now();
  if (i >= 0) all[i] = next; else all.push(next);
  save("outreach", all);
  return next;
}