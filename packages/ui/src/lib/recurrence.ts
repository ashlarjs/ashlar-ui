import { addDays, addMonths, diffDays, minutesOfDay, sameDay, startOfWeek } from "./dates";
import { en, type UiMessages } from "../components/locales/en";

/*
 * Repeating events, a small subset of iCalendar RRULE: daily, weekly (optionally on chosen
 * weekdays), monthly on the same date, yearly on the same date. Months without that date are
 * skipped, as RRULE does. Times of day survive daylight-saving changes.
 */

export type Recurrence = {
  freq: "daily" | "weekly" | "monthly" | "yearly";
  /** Every n days, weeks, months or years. Default 1. */
  interval?: number;
  /** Weekly only: the weekdays it falls on, 0 = Sunday. Default the start's weekday. */
  byWeekday?: number[];
  /** Stop after this many occurrences. */
  count?: number;
  /** Stop after this date (inclusive). */
  until?: Date;
  /** Dates of occurrences that were cancelled. */
  exceptions?: Date[];
};

export type Occurrence = {
  start: Date;
  end: Date;
  /** Position in the series from 0, stable while the whole series moves. */
  index: number;
};

const MAX_STEPS = 20_000;

/** Occurrences of a series that touch [from, to]. */
export function expandRecurrence(start: Date, end: Date, rule: Recurrence, from: Date, to: Date): Occurrence[] {
  const out: Occurrence[] = [];
  const every = Math.max(1, Math.floor(rule.interval ?? 1));
  const duration = +end - +start;
  const until = rule.until ? +addDays(rule.until, 1) : Infinity;
  const skip = rule.exceptions ?? [];
  let index = 0;
  // Returns false once the series is past the window or done.
  const take = (s: Date) => {
    if (+s < +start) return true;
    if ((rule.count !== undefined && index >= rule.count) || +s >= until || +s > +to) return false;
    const i = index++;
    if (skip.some((x) => sameDay(x, s))) return true;
    const e = new Date(+s + duration);
    if (+e > +from || (duration === 0 && +s >= +from)) out.push({ start: s, end: e, index: i });
    return true;
  };
  const at = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate(), start.getHours(), start.getMinutes(), start.getSeconds());

  if (rule.freq === "daily") {
    // Without a count, jump close to the window instead of walking from the first day.
    let k = rule.count === undefined ? Math.max(0, Math.floor(diffDays(start, from) / every) - Math.ceil(duration / 864e5) - 1) : 0;
    index = k;
    for (let n = 0; n < MAX_STEPS && take(addDays(start, k * every)); n++) k++;
  } else if (rule.freq === "weekly") {
    const days = [...new Set((rule.byWeekday?.length ? rule.byWeekday : [start.getDay()]).map((d) => ((d % 7) + 7) % 7))].sort((a, b) => a - b);
    const week0 = startOfWeek(start, 0);
    outer: for (let w = 0; w < MAX_STEPS; w++) {
      const base = addDays(week0, w * 7 * every);
      for (const d of days) if (!take(at(addDays(base, d)))) break outer;
    }
  } else {
    const months = rule.freq === "monthly" ? every : every * 12;
    for (let k = 0; k < MAX_STEPS; k++) {
      const s = addMonths(start, k * months);
      // addMonths clamps to the month's last day; RRULE skips such months instead.
      if (s.getDate() !== start.getDate()) continue;
      if (!take(at(s))) break;
    }
  }
  return out;
}

/** Shifts a weekly rule's weekdays along with a series moved by `days`. */
export function shiftRecurrence(rule: Recurrence, days: number): Recurrence {
  if (!days || rule.freq !== "weekly" || !rule.byWeekday?.length) return rule;
  return { ...rule, byWeekday: rule.byWeekday.map((d) => (((d + days) % 7) + 7) % 7) };
}

/** Moves `base` by the same days and minutes that took `from` to `to`. */
export function shiftLike(base: Date, from: Date, to: Date) {
  return new Date(+addDays(base, diffDays(from, to)) + (minutesOfDay(to) - minutesOfDay(from)) * 60_000);
}

/**
 * "Every week on Mon, Wed", "Every 2 days", "Every month", in the words given (the LocaleProvider's
 * `recurrence` set, from `useLabels("recurrence")`; English by default).
 */
export function describeRecurrence(rule: Recurrence, locale?: string, words: UiMessages["recurrence"] = en.recurrence) {
  const every = rule.interval ?? 1;
  const text = words[rule.freq](every);
  if (rule.freq === "weekly" && rule.byWeekday?.length) {
    const fmt = new Intl.DateTimeFormat(locale, { weekday: "short" });
    const days = [...rule.byWeekday].sort((a, b) => a - b).map((d) => fmt.format(new Date(2024, 0, 7 + d)));
    return words.onDays(text, new Intl.ListFormat(locale, { style: "short", type: "unit" }).format(days));
  }
  return text;
}
