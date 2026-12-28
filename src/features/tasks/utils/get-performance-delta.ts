import {
  PERFORMANCE_TIER,
  type PerformanceTier,
} from "../types/performance-tier";
import { secondsToRoundedMinutes } from "@/utils/duration";

interface Props {
  expected_seconds: number;
  duration_seconds: number;
}

export interface PerformanceDelta {
  minutes: number;
  tier: PerformanceTier;
}

function getTier(minutes: number): PerformanceTier {
  if (minutes > 0) return PERFORMANCE_TIER.AHEAD;
  if (minutes < 0) return PERFORMANCE_TIER.LATE;
  return PERFORMANCE_TIER.ON_TIME;
}

/**
 * Compares a task's duration against its expected time.
 *
 * @param props.expected_seconds - How long the task should take.
 * @param props.duration_seconds - How long the task took.
 * @returns Minutes won (positive) or lost (negative), rounded to the nearest
 * minute and never `-0`, plus its {@link PerformanceTier}.
 */
export function getPerformanceDelta({
  expected_seconds,
  duration_seconds,
}: Props): PerformanceDelta {
  const minutes = secondsToRoundedMinutes(expected_seconds - duration_seconds);

  return { minutes, tier: getTier(minutes) };
}
