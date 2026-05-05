import { ActivityDefinition } from '@/types/fitness';
import { MAX_DAILY_POINTS } from '@/lib/activities';

/**
 * Calculate integer points based on activity, duration and distance.
 * Points are capped per call (not per day — daily cap is handled separately).
 */
export function calculatePoints(
  activity: ActivityDefinition,
  totalMinutes: number,
  distanceKm: number
): number {
  let raw = 0;

  if (activity.metric === 'time' && activity.minutesPerPoint) {
    raw = Math.floor(totalMinutes / activity.minutesPerPoint);
  } else if (activity.metric === 'distance' && activity.kmPerPoint) {
    raw = Math.floor(distanceKm / activity.kmPerPoint);
  }

  return Math.max(0, raw);
}

/**
 * Given points earned today already, calculate how many more points
 * this activity submission can award (respecting the daily cap).
 */
export function calculateEarnablePoints(
  activity: ActivityDefinition,
  totalMinutes: number,
  distanceKm: number,
  pointsAlreadyToday: number
): number {
  const raw = calculatePoints(activity, totalMinutes, distanceKm);
  const remaining = MAX_DAILY_POINTS - pointsAlreadyToday;
  return Math.min(raw, remaining);
}

/**
 * Convert HH:MM inputs into total minutes
 */
export function toTotalMinutes(hours: number, minutes: number): number {
  return hours * 60 + minutes;
}
