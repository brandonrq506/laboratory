/**
 * Duration helpers. The single place where the app converts how long something takes between
 * seconds, minutes and hours, and turns it into text. Performance Deltas have their own text.
 *
 * Units:
 * - **Seconds** are what the API stores and accepts, in every `*_seconds` field.
 * - **Minutes** are what a person types, picks or wins and loses.
 *
 * Every parameter names its unit. Text never throws: a negative duration gets a minus sign, and a
 * missing one reads as zero. App code never writes `* 60`, `/ 60` or `padStart` for a duration
 * outside this file. Times of day, such as `14:40`, are not durations and stay with date-fns.
 */
import {
  minutesInHour,
  secondsInHour,
  secondsInMinute,
} from "date-fns/constants";

import { MINUS_SIGN } from "@/constants/signs";

export { hoursToMinutes, minutesToSeconds } from "date-fns";

const PADDING = 2;

const pad = (value: number) => String(value).padStart(PADDING, "0");

const getMinusSign = (value: number) =>
  Math.trunc(value) < 0 ? MINUS_SIGN : "";

const splitSeconds = (totalSeconds: number) => {
  const total = Math.trunc(Math.abs(totalSeconds)) || 0;

  return {
    hours: Math.trunc(total / secondsInHour),
    minutes: Math.trunc((total % secondsInHour) / secondsInMinute),
    seconds: total % secondsInMinute,
  };
};

/**
 * Converts seconds to whole minutes, rounding to the nearest one. Never returns `-0`.
 *
 * @example
 * secondsToRoundedMinutes(2700); // 45
 * secondsToRoundedMinutes(-90); // -1
 */
export const secondsToRoundedMinutes = (seconds: number) =>
  Math.round(seconds / secondsInMinute) || 0;

/**
 * Splits minutes into whole hours and the minutes left over.
 *
 * @example
 * minutesToHoursAndMinutes(84); // { hours: 1, minutes: 24 }
 */
export const minutesToHoursAndMinutes = (totalMinutes: number) => ({
  hours: Math.trunc(totalMinutes / minutesInHour),
  minutes: totalMinutes % minutesInHour,
});

/**
 * Formats a duration that no longer changes, with its largest unit as a suffix. Parts that are zero
 * at the end are left out.
 *
 * @example
 * formatSeconds(45); // "45s"
 * formatSeconds(1450); // "24:10m"
 * formatSeconds(5400); // "1:30h"
 */
export const formatSeconds = (totalSeconds: number) => {
  const { hours, minutes, seconds } = splitSeconds(totalSeconds);
  const sign = getMinusSign(totalSeconds);
  const secondsPart = seconds > 0 ? `:${pad(seconds)}` : "";

  if (hours > 0) {
    const minutesPart = minutes > 0 || seconds > 0 ? `:${pad(minutes)}` : "";
    return `${sign}${hours}${minutesPart}${secondsPart}h`;
  }
  if (minutes > 0) return `${sign}${minutes}${secondsPart}m`;

  return `${sign}${seconds}s`;
};

/**
 * Formats a duration that is still running: minutes and seconds under an hour, hours and minutes
 * from an hour up.
 *
 * @example
 * formatRunningTime(1450); // "24:10"
 * formatRunningTime(-3960); // "−01:06h"
 */
export const formatRunningTime = (totalSeconds: number) => {
  const { hours, minutes, seconds } = splitSeconds(totalSeconds);
  const sign = getMinusSign(totalSeconds);

  return hours > 0
    ? `${sign}${pad(hours)}:${pad(minutes)}h`
    : `${sign}${pad(minutes)}:${pad(seconds)}`;
};

/**
 * Formats seconds as hours and minutes with two digits each, so that sorting the texts sorts the
 * durations. Leftover seconds are dropped.
 *
 * @example
 * secondsToHHmm(5400); // "01:30"
 */
export const secondsToHHmm = (totalSeconds: number) => {
  const { hours, minutes } = splitSeconds(totalSeconds);
  const sign = getMinusSign(totalSeconds / secondsInMinute);

  return `${sign}${pad(hours)}:${pad(minutes)}`;
};

/**
 * Formats minutes as hours and minutes with two digits each.
 *
 * @example
 * minutesToHHmm(84); // "01:24"
 */
export const minutesToHHmm = (totalMinutes: number) =>
  secondsToHHmm(totalMinutes * secondsInMinute);
