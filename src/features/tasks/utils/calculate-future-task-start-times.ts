import { isValid, parseISO } from "date-fns";

import { calculateScheduledTaskStartTimes } from "./calculate-expected-start-times";

import type { ScheduledTaskAPI, ScheduledTaskPreview } from "../types/task";

export const calculateFutureTaskStartTimes = (
  tasks: readonly ScheduledTaskAPI[],
  date: string,
  startTime: string,
): readonly ScheduledTaskPreview[] => {
  const startsAt = parseISO(`${date}T${startTime}`);
  if (!startTime || !isValid(startsAt)) return tasks;

  return calculateScheduledTaskStartTimes(tasks, startsAt);
};
