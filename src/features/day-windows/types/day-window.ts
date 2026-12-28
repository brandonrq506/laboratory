import type { ObjectValues } from "@/types/core/object-values";

export const ISO_DAY = {
  MONDAY: 1,
  TUESDAY: 2,
  WEDNESDAY: 3,
  THURSDAY: 4,
  FRIDAY: 5,
  SATURDAY: 6,
  SUNDAY: 7,
} as const;

export type DayOfWeek = ObjectValues<typeof ISO_DAY>;

export interface DayWindowTimes {
  day_start: string | null;
  day_end: string | null;
}

export interface DayWindow extends DayWindowTimes {
  day_of_week: DayOfWeek;
}
