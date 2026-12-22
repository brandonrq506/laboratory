import type { DayWindowTimes } from "../types/day-window";

export const isValidDayWindow = ({ day_start, day_end }: DayWindowTimes) =>
  !day_start || !day_end || day_end > day_start;
