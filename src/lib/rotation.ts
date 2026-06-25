import { getISOWeek, getISOWeekYear, startOfISOWeek } from "date-fns";

export function weekKeyFor(date: Date): string {
  const year = getISOWeekYear(date);
  const week = getISOWeek(date);
  return `${year}-W${String(week).padStart(2, "0")}`;
}

export function weekStartFor(date: Date): Date {
  return startOfISOWeek(date);
}

/** Picks the assignee for a room given the rotation order and the current ISO week number. */
export function assigneeForWeek<T>(rotationOrder: T[], date: Date): T | undefined {
  if (rotationOrder.length === 0) return undefined;
  const week = getISOWeek(date);
  return rotationOrder[week % rotationOrder.length];
}

const WEEKDAY_INDEX: Record<string, number> = {
  Sunday: 0,
  Monday: 1,
  Tuesday: 2,
  Wednesday: 3,
  Thursday: 4,
  Friday: 5,
  Saturday: 6,
};

/** Returns 0 (Sunday) - 6 (Saturday) for `date` as observed in `timeZone`. */
export function dayOfWeekInTimeZone(date: Date, timeZone: string): number {
  const weekday = new Intl.DateTimeFormat("en-US", { timeZone, weekday: "long" }).format(date);
  return WEEKDAY_INDEX[weekday] ?? date.getUTCDay();
}
