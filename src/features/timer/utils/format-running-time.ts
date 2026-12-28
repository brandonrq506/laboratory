/**
 * The time of the Task in progress: minutes and seconds under an hour, hours and minutes from
 * an hour up. `secondsToTime` is for times that no longer change, and writes them as `24:10m`.
 */
import { secondsInHour, secondsInMinute } from "date-fns/constants";

import { MINUS_SIGN } from "@/features/tasks/constants/performance";
import { formatSixtieths } from "./format-sixtieths";

const formatUnsigned = (seconds: number) =>
  seconds < secondsInHour
    ? formatSixtieths(seconds)
    : `${formatSixtieths(Math.floor(seconds / secondsInMinute))}h`;

export const formatRunningTime = (secondsLeftOrSpent: number) =>
  `${secondsLeftOrSpent < 0 ? MINUS_SIGN : ""}${formatUnsigned(Math.abs(secondsLeftOrSpent))}`;
