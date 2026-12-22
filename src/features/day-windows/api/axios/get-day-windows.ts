import { DAY_WINDOWS_ENDPOINT, apiV1 } from "@/libs/axios";
import type { DayWindow } from "../../types/day-window";

export const getDayWindows = async (signal?: AbortSignal) => {
  const response = await apiV1.get<DayWindow[]>(DAY_WINDOWS_ENDPOINT, {
    signal,
  });
  return response.data;
};
