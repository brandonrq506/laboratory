import { getISODay, parseISO } from "date-fns";
import type { DayWindow } from "../types/day-window";

export const getDayStart = (dayWindows: DayWindow[], date: string) => {
  const dayOfWeek = getISODay(parseISO(date));

  return dayWindows.find(({ day_of_week }) => day_of_week === dayOfWeek)
    ?.day_start;
};
