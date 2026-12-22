import { format, setISODay } from "date-fns";
import type { DayOfWeek } from "../types/day-window";

export const getDayName = (dayOfWeek: DayOfWeek) =>
  format(setISODay(new Date(), dayOfWeek), "EEEE");
