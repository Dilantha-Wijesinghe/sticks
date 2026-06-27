import { format } from "date-fns";

/**
 * The single local-day key used everywhere day-bucketing happens (grouping,
 * heatmap, day detail). Using local time keeps "a specific day" consistent with
 * what the user actually experienced. Cross-timezone day-shift on import is a
 * deliberate non-goal for a personal tracker.
 */
export function dayKey(ts: string | number | Date): string {
  return format(new Date(ts), "yyyy-MM-dd");
}

/** Human label for a day key, e.g. "Mon, 27 Jun". */
export function dayLabel(ts: string | number | Date): string {
  return format(new Date(ts), "EEE, d MMM");
}

/** Time-of-day label, e.g. "3:40 PM". */
export function timeLabel(ts: string | number | Date): string {
  return format(new Date(ts), "h:mm a");
}
