import type { CompletedTaskAPI } from "@/features/tasks/types/task";

import { addHours, subMinutes } from "date-fns";
import { minutesInHour, secondsInMinute } from "date-fns/constants";
import { completedTasks } from "@/test/store/tasks";

const EXP_MINUTES = 30;
const FIRST_END = new Date("2026-10-18T08:00:00");

/** Completed Task ending at `end` with the given Performance Delta. */
const makeCompletedTask = (
  deltaMinutes: number,
  end: Date,
): CompletedTaskAPI => {
  const base = completedTasks[0];
  const start = subMinutes(end, EXP_MINUTES - deltaMinutes);

  return {
    ...base,
    expected_seconds: EXP_MINUTES * secondsInMinute,
    start_time: start.toISOString(),
    end_time: end.toISOString(),
  };
};

/** The same Completed Tasks, of an Activity whose time changes. */
export const withChangingTime = (tasks: CompletedTaskAPI[]) =>
  tasks.map((task) => ({
    ...task,
    activity: {
      ...task.activity,
      exp_seconds_options: [EXP_MINUTES, minutesInHour].map(
        (minutes) => minutes * secondsInMinute,
      ),
    },
  }));

/** Completed Tasks in completion order, one per hour, with the given deltas. */
export const makeCompletedDay = (deltas: number[]) =>
  deltas.map((delta, index) =>
    makeCompletedTask(delta, addHours(FIRST_END, index)),
  );
