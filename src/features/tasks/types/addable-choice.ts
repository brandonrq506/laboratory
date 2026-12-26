import type { ActivityWithCategory } from "@/features/activities/types/activity";

/** What a row of the add pop-up does. Without a duration, it adds the usual one. */
export interface AddableChoice {
  activity?: ActivityWithCategory;
  add: (expectedSeconds?: number) => void;
}
