import { minutesInHour } from "date-fns/constants";
import { minutesToHHmm } from "@/utils/duration";

const getTextUnderNumber = (minutesLeft: number, unit: string) => {
  if (minutesLeft === 0) return "time's up";
  return minutesLeft > 0 ? `${unit} left` : `${unit} over`;
};

/**
 * The two texts the Focus Screen shows for the minutes left: a big number and the words under it.
 *
 * @param minutesLeft - Zero or less once time is up.
 *
 * @example
 * getBigNumberAndLabel(24); // { bigNumber: "24", label: "min left" }
 * getBigNumberAndLabel(-66); // { bigNumber: "01:06", label: "hours over" }
 */
export const getBigNumberAndLabel = (minutesLeft: number) => {
  const minutes = Math.abs(minutesLeft);
  const hasHours = minutes >= minutesInHour;

  return {
    bigNumber: hasHours ? minutesToHHmm(minutes) : String(minutes),
    label: getTextUnderNumber(minutesLeft, hasHours ? "hours" : "min"),
  };
};
