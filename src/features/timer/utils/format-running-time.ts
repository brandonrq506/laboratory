/**
 * The time of the Task in progress: minutes and seconds under an hour, hours and minutes from
 * an hour up. `secondsToTime` is for times that no longer change, and writes them as `24:10m`.
 */
import { secondsInHour, secondsInMinute } from "date-fns/constants";

import { MINUS_SIGN } from "@/features/tasks/constants/performance";

const PADDING = 2;

const formatSixtieths = (total: number) => {
  const whole = Math.floor(total / secondsInMinute);
  const remainder = String(total % secondsInMinute).padStart(PADDING, "0");

  return `${whole}:${remainder}`;
};

const formatUnsigned = (seconds: number) =>
  seconds < secondsInHour
    ? formatSixtieths(seconds)
    : `${formatSixtieths(Math.floor(seconds / secondsInMinute))}h`;

export const formatRunningTime = (seconds: number) =>
  `${seconds < 0 ? MINUS_SIGN : ""}${formatUnsigned(Math.abs(seconds))}`;
