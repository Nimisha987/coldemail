export const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
export const isPast = (d: Date) => startOfDay(d).getTime() < startOfDay(new Date()).getTime();

// The 7 days (Sun to Sat) of the week `offset` weeks from this one.
export function weekOf(offset: number): Date[] {
  const t = startOfDay(new Date());
  const sun = new Date(t.getFullYear(), t.getMonth(), t.getDate() - t.getDay() + offset * 7);
  return Array.from({ length: 7 }, (_, i) => new Date(sun.getFullYear(), sun.getMonth(), sun.getDate() + i));
}

export const fmtDay = (d: Date | number) => new Date(d).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" });
export const fmtTime = (d: Date | number) => new Date(d).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" });
export const hourLabel = (h: number) => `${((h + 11) % 12) + 1}:00 ${h < 12 ? "AM" : "PM"}`;

// Spreads `count` emails evenly over the chosen days inside [startH, endH], so they never all go out at once.
export function spread(count: number, days: Date[], startH: number, endH: number): number[] {
  if (!days.length || count <= 0) return [];
  const base = Math.floor(count / days.length);
  const extra = count % days.length;
  const out: number[] = [];
  days.forEach((d, i) => {
    const n = base + (i < extra ? 1 : 0);
    for (let k = 0; k < n; k++) {
      const mins = startH * 60 + ((k + 0.5) / n) * (endH - startH) * 60;
      out.push(new Date(d.getFullYear(), d.getMonth(), d.getDate(), 0, Math.round(mins)).getTime());
    }
  });
  return out;
}