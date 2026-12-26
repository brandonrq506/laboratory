import { endOfDay, min, roundToNearestMinutes } from "date-fns";
import { floorSeconds } from "@/utils";

import {
  type CompletedTaskAPI,
  type InProgressTaskAPI,
  TASK_STATUS,
} from "../types/task";

interface Props {
  task: InProgressTaskAPI;
  endTime: string;
}

export const transitionInProgressTaskToCompleted = ({
  task,
  endTime,
}: Props): CompletedTaskAPI => {
  const lastMinuteOfStartDay = floorSeconds(endOfDay(task.start_time));
  const nearestMinuteInStartDay = (time: string) =>
    min([roundToNearestMinutes(time), lastMinuteOfStartDay]).toISOString();

  return {
    ...task,
    status: TASK_STATUS.COMPLETED,
    start_time: nearestMinuteInStartDay(task.start_time),
    end_time: nearestMinuteInStartDay(endTime),
  };
};
