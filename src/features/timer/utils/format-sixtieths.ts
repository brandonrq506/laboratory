import { secondsInMinute } from "date-fns/constants";

const PADDING = 2;

/**
 * Splits a total by sixty: seconds become minutes and seconds, and minutes become hours and minutes.
 *
 * @example
 * formatSixtieths(1450); // "24:10"
 * formatSixtieths(66); // "1:06"
 */
export const formatSixtieths = (total: number) => {
  const whole = Math.floor(total / secondsInMinute);
  const remainder = String(total % secondsInMinute).padStart(PADDING, "0");

  return `${whole}:${remainder}`;
};
