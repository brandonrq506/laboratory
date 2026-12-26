import type { ActivityWithCategory } from "@/features/activities/types/activity";
import { activities } from "./activities";
import { secondsInHour } from "date-fns/constants";

const QUARTER_HOUR = 900;
const HALF_HOUR = 1800;
const THREE_QUARTERS_HOUR = 2700;

export const changingActivity: ActivityWithCategory = {
  ...activities[0],
  id: 90,
  name: "Work",
  exp_seconds: HALF_HOUR,
  exp_seconds_options: [
    QUARTER_HOUR,
    HALF_HOUR,
    THREE_QUARTERS_HOUR,
    secondsInHour,
  ],
};
