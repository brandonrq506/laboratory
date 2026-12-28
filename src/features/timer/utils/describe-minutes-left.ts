import { formatSixtieths } from "./format-sixtieths";
import { minutesInHour } from "date-fns/constants";

/**
 * Describes the time of the Task in progress in whole minutes.
 *
 * @param minutesLeft - Zero or less once time is up.
 *
 * @example
 * describeMinutesLeft(24); // { amount: "24", label: "min left" }
 * describeMinutesLeft(-66); // { amount: "1:06", label: "hours over" }
 */
export const describeMinutesLeft = (minutesLeft: number) => {
  const minutes = Math.abs(minutesLeft);
  const hasHours = minutes >= minutesInHour;
  const isTimeUp = minutesLeft <= 0;

  return {
    amount: hasHours ? formatSixtieths(minutes) : String(minutes),
    label: `${hasHours ? "hours" : "min"} ${isTimeUp ? "over" : "left"}`,
  };
};
