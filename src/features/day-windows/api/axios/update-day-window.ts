import { DAY_WINDOWS_ENDPOINT, apiV1 } from "@/libs/axios";
import type { DayWindow } from "../../types/day-window";

export const updateDayWindow = async ({ day_of_week, ...times }: DayWindow) => {
  const URL = `${DAY_WINDOWS_ENDPOINT}/${day_of_week}`;

  const response = await apiV1.put<DayWindow>(URL, times);
  return response.data;
};
