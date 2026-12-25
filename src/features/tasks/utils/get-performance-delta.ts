import {
  PERFORMANCE_TIER,
  type PerformanceTier,
} from "../types/performance-tier";
import { secondsInMinute } from "date-fns/constants";

interface Props {
  expected_seconds: number;
  max_seconds: number;
  duration_seconds: number;
}

export interface PerformanceDelta {
  minutes: number;
  tier: PerformanceTier;
}

function getTier(minutes: number, isOverMax: boolean): PerformanceTier {
  if (minutes > 0) return PERFORMANCE_TIER.AHEAD;
  if (minutes === 0) return PERFORMANCE_TIER.ON_TIME;
  if (isOverMax) return PERFORMANCE_TIER.OVER;
  return PERFORMANCE_TIER.LATE;
}

/**
 * Compares a task's duration against its expected time.
 *
 * @param props.expected_seconds - How long the task should take.
 * @param props.max_seconds - Longest the task may take before it is over.
 * @param props.duration_seconds - How long the task took.
 * @returns Minutes won (positive) or lost (negative), rounded to the nearest
 * minute and never `-0`, plus its {@link PerformanceTier}.
 */
export function getPerformanceDelta({
  expected_seconds,
  max_seconds,
  duration_seconds,
}: Props): PerformanceDelta {
  const minutes =
    Math.round((expected_seconds - duration_seconds) / secondsInMinute) || 0;

  return { minutes, tier: getTier(minutes, duration_seconds > max_seconds) };
}
