/** The Duration Options of an Activity while they are edited in its form. */
import { minutesInDay, minutesInHour } from "date-fns/constants";
import type { DurationsInMinutes } from "../types/activity-form";

export const MIN_DURATIONS = 2;
export const MAX_DURATIONS = 4;

const QUARTER_HOUR = 15;
const HALF_HOUR = 30;
const THREE_QUARTERS = 45;

export const SUGGESTED_DURATIONS: DurationsInMinutes = {
  options: [QUARTER_HOUR, HALF_HOUR, THREE_QUARTERS, minutesInHour],
  usual: HALF_HOUR,
};

const sortFromShortest = (options: number[]) =>
  options.toSorted((a, b) => a - b);

const findClosest = (options: number[], minutes: number) =>
  options.reduce((closest, option) =>
    Math.abs(option - minutes) < Math.abs(closest - minutes) ? option : closest,
  );

export const isValidDuration = (minutes: number) =>
  Number.isInteger(minutes) && minutes >= 1 && minutes < minutesInDay;

export const addDuration = (
  { options, usual }: DurationsInMinutes,
  minutes: number,
): DurationsInMinutes => ({
  options: sortFromShortest([...options, minutes]),
  usual,
});

export const removeDuration = (
  { options, usual }: DurationsInMinutes,
  minutes: number,
): DurationsInMinutes => {
  const remaining = options.filter((option) => option !== minutes);

  return {
    options: remaining,
    usual: usual === minutes ? findClosest(remaining, minutes) : usual,
  };
};

export const replaceClosestWithUsual = (
  { options }: DurationsInMinutes,
  usual: number,
): DurationsInMinutes => {
  if (options.includes(usual)) return { options, usual };

  const closestIndex = options.indexOf(findClosest(options, usual));

  return {
    options: sortFromShortest(options.with(closestIndex, usual)),
    usual,
  };
};
