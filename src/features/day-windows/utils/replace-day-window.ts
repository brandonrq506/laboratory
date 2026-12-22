import type { DayWindow } from "../types/day-window";

export const replaceDayWindow = (
  dayWindows: DayWindow[],
  replacement: DayWindow,
) =>
  dayWindows.map((dayWindow) =>
    dayWindow.day_of_week === replacement.day_of_week ? replacement : dayWindow,
  );
