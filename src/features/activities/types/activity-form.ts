import type { ObjectValues } from "@/types/core/object-values";
import type { Option } from "@/types/core/option";

export const ACTIVITY_TIME = {
  SAME: "same",
  CHANGES: "changes",
} as const;

type ActivityTime = ObjectValues<typeof ACTIVITY_TIME>;

export interface DurationsInMinutes {
  options: number[];
  usual: number;
}

export type ActivityFormValues = {
  activity_time: ActivityTime;
  category_id: Option | null;
  durations: DurationsInMinutes;
  exp_time_hours: number;
  exp_time_minutes: number;
  name: string;
  new_duration: number | null;
};
