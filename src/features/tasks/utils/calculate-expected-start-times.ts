import type {
  InProgressTaskAPI,
  ScheduledTaskAPI,
  ScheduledTaskWithEST,
} from "../types/task";
import { addSeconds, differenceInSeconds } from "date-fns";
import { calculateTimelineStartTimes } from "@/utils/calculate-timeline-start-times";
import { floorMilliseconds } from "@/utils";
import { secondsInMinute } from "date-fns/constants";

const DEFAULT_TASK_DURATION_MINUTES = 30;
const DEFAULT_TASK_DURATION_SECONDS =
  DEFAULT_TASK_DURATION_MINUTES * secondsInMinute;

const getReservedSeconds = ({ activity }: ScheduledTaskAPI) =>
  activity.exp_seconds > 0
    ? activity.exp_seconds
    : DEFAULT_TASK_DURATION_SECONDS;

export const calculateScheduledTaskStartTimes = (
  tasks: readonly ScheduledTaskAPI[],
  startsAt: Date,
): ScheduledTaskWithEST[] =>
  calculateTimelineStartTimes(tasks, startsAt, getReservedSeconds);

/**
 * Calculates the expected start times for scheduled tasks
 * Takes into account any in-progress task and calculates a cumulative timeline
 */
type FnDef = (
  scheduledTasks: readonly ScheduledTaskAPI[] | undefined,
  inProgressTask: InProgressTaskAPI | undefined,
) => ScheduledTaskWithEST[];

export const calculateExpectedStartTimes: FnDef = (
  scheduledTasks,
  inProgressTask,
) => {
  if (!scheduledTasks || scheduledTasks.length === 0) return [];

  // Base time starts from now
  let nextStartTime = floorMilliseconds(new Date());

  // If there's an in-progress task, calculate its expected end time
  if (inProgressTask) {
    const startTime = new Date(inProgressTask.start_time);
    const expectedTimeSeconds = inProgressTask.activity.exp_seconds;

    // Calculate elapsed time from start to now
    const elapsedSeconds = differenceInSeconds(nextStartTime, startTime);

    // If the exp_time exists and the task is still in progress according to exp_time
    if (expectedTimeSeconds > 0 && elapsedSeconds < expectedTimeSeconds) {
      // Task still has time left, add the remaining time to the current time
      const remainingSeconds = expectedTimeSeconds - elapsedSeconds;
      nextStartTime = addSeconds(nextStartTime, remainingSeconds);
    }
    // Otherwise, use the current time as next start time
  }

  return calculateScheduledTaskStartTimes(scheduledTasks, nextStartTime);
};
