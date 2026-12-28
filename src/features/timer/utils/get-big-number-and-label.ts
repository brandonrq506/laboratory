import { formatSixtieths } from "./format-sixtieths";
import { minutesInHour } from "date-fns/constants";

/**
 * The two texts the Focus Screen shows for the minutes left: a big number and the words under it.
 *
 * @param minutesLeft - Zero or less once time is up.
 *
 * @example
 * getBigNumberAndLabel(24); // { bigNumber: "24", label: "min left" }
 * getBigNumberAndLabel(-66); // { bigNumber: "1:06", label: "hours over" }
 */
export const getBigNumberAndLabel = (minutesLeft: number) => {
  const minutes = Math.abs(minutesLeft);
  const hasHours = minutes >= minutesInHour;
  const isTimeUp = minutesLeft <= 0;

  return {
    bigNumber: hasHours ? formatSixtieths(minutes) : String(minutes),
    label: `${hasHours ? "hours" : "min"} ${isTimeUp ? "over" : "left"}`,
  };
};
