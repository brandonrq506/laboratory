import {
  type DayWindow,
  ISO_DAY,
} from "@/features/day-windows/types/day-window";

export const unsetDayWindows: DayWindow[] = Object.values(ISO_DAY).map(
  (day_of_week) => ({ day_of_week, day_start: null, day_end: null }),
);

export const dayWindows: DayWindow[] = unsetDayWindows.map((dayWindow) =>
  dayWindow.day_of_week === ISO_DAY.MONDAY
    ? { ...dayWindow, day_start: "06:00", day_end: "22:00" }
    : dayWindow,
);
