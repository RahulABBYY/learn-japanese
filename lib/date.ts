import { differenceInCalendarDays, format, parseISO } from "date-fns";

export const EXAM_DATE_ISO = "2026-11-15";
export const DEFAULT_START_DATE_ISO = "2026-05-19";
export const TOTAL_PREP_DAYS = 180;

export function todayIso(): string {
  return format(new Date(), "yyyy-MM-dd");
}

export function dayNumber(startDateIso: string, now: Date = new Date()): number {
  const start = parseISO(startDateIso);
  return differenceInCalendarDays(now, start) + 1;
}

export function daysUntilExam(examDateIso: string = EXAM_DATE_ISO, now: Date = new Date()): number {
  return differenceInCalendarDays(parseISO(examDateIso), now);
}

export function formatDate(iso: string): string {
  return format(parseISO(iso), "EEE, MMM d, yyyy");
}
