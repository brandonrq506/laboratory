import { addSeconds, parseISO } from "date-fns";
import type { TimeBox } from "../types/time-box";

export const getExpectedEnd = ({ start_time, expected_seconds }: TimeBox) =>
  addSeconds(parseISO(start_time), expected_seconds);
