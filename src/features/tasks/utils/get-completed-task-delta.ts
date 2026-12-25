import type { CompletedTaskAPI } from "@/features/tasks/types/task";

import { getDurationInSeconds } from "./get-duration-in-seconds";
import { getPerformanceDelta } from "./get-performance-delta";

/** Performance Delta of a Completed Task against its own Expected Time. */
export function getCompletedTaskDelta(task: CompletedTaskAPI) {
  return getPerformanceDelta({
    expected_seconds: task.expected_seconds,
    max_seconds: task.activity.max_seconds,
    duration_seconds: getDurationInSeconds(task.start_time, task.end_time),
  });
}
