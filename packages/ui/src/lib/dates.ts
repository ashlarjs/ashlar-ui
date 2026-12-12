/*
 * Local-time date helpers shared by the scheduling components (Event Calendar, Gantt). Days move
 * through the Date constructor, not by adding 24h, so times of day survive daylight-saving changes.
 */

export const MINUTE = 60_000;
export const DAY = 86_400_000;

export const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
export const startOfMonth = (d: Date) => new Date(d.getFullYear(), d.getMonth(), 1);

/** The same time of day, `n` days later. */
export const addDays = (d: Date, n: number) =>
  new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, d.getHours(), d.getMinutes(), d.getSeconds(), d.getMilliseconds());
export const addMinutes = (d: Date, n: number) => new Date(d.getTime() + n * MINUTE);

/** `n` months later, clamped to the last day of a shorter month. */
export function addMonths(d: Date, n: number) {
  const target = new Date(d.getFullYear(), d.getMonth() + n, 1);
  const last = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate();
  return new Date(target.getFullYear(), target.getMonth(), Math.min(d.getDate(), last), d.getHours(), d.getMinutes());
}

/** The first day of `d`'s week, for weeks starting on `weekStartsOn` (0 = Sunday). */
export const startOfWeek = (d: Date, weekStartsOn = 0) => addDays(startOfDay(d), -((d.getDay() - weekStartsOn + 7) % 7));

/** Whole calendar days from `a` to `b`, ignoring time of day and DST. */
export const diffDays = (a: Date, b: Date) =>
  Math.round((Date.UTC(b.getFullYear(), b.getMonth(), b.getDate()) - Date.UTC(a.getFullYear(), a.getMonth(), a.getDate())) / DAY);

export const sameDay = (a?: Date | null, b?: Date | null) => !!a && !!b && diffDays(a, b) === 0;
export const minutesOfDay = (d: Date) => d.getHours() * 60 + d.getMinutes();

/** `2026-06-24`, in local time. */
export const dayKey = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export const fromDayKey = (key: string) => {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d);
};

/** The last calendar day a span touches; an end at exactly midnight belongs to the day before. */
export const lastDayOf = (start: Date, end: Date) => {
  const last = startOfDay(new Date(Math.max(start.getTime(), end.getTime() - 1)));
  return last < startOfDay(start) ? startOfDay(start) : last;
};

/** Every day from `from` through `to`, inclusive. */
export function eachDay(from: Date, to: Date) {
  const out: Date[] = [];
  for (let d = startOfDay(from), n = 0; d <= to && n < 1000; d = addDays(d, 1), n++) out.push(d);
  return out;
}

/** Rounds minutes to the nearest step. */
export const snap = (minutes: number, step: number) => Math.round(minutes / step) * step;
