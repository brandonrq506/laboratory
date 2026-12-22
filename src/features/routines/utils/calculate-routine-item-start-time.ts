import { set } from "date-fns";

import type {
  RoutineItem,
  RoutineItemWithExpectedStartTime,
} from "../types/routine";
import { floorMilliseconds, splitHHMM } from "@/utils";
import { calculateTimelineStartTimes } from "@/utils/calculate-timeline-start-times";

const deriveInitialStartTime = (startTime: string | null) => {
  const now = floorMilliseconds(new Date());

  if (!startTime) return now;

  const [hours, minutes] = splitHHMM(startTime);
  if (Number.isNaN(hours) || Number.isNaN(minutes)) return now;

  return set(now, {
    hours,
    minutes,
    seconds: 0,
    milliseconds: 0,
  });
};

export const calculateRoutineItemStartTime = (
  routineItems: RoutineItem[],
  start_time: string | null,
): RoutineItemWithExpectedStartTime[] => {
  if (!routineItems || routineItems.length === 0) return [];

  return calculateTimelineStartTimes(
    routineItems,
    deriveInitialStartTime(start_time),
    (item) => Math.max(0, item.item_exp_seconds ?? 0),
  );
};
