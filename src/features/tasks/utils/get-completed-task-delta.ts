import type { CompletedTaskAPI } from "@/features/tasks/types/task";

import { getDurationInSeconds } from "./get-duration-in-seconds";
import { getPerformanceDelta } from "./get-performance-delta";
import { hasChangingTime } from "@/features/activities/utils/has-changing-time";

/**
 * Performance Delta of a Completed Task against its own Expected Time,
 * or `null` when its Activity's time changes, so it was neither won nor lost.
 */
export function getCompletedTaskDelta(task: CompletedTaskAPI) {
  if (hasChangingTime(task.activity)) return null;

  return getPerformanceDelta({
    expected_seconds: task.expected_seconds,
    duration_seconds: getDurationInSeconds(task.start_time, task.end_time),
  });
}
