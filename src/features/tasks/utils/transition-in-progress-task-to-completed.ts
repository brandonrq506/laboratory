import { roundToNearestMinutes } from "date-fns";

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
}: Props): CompletedTaskAPI => ({
  ...task,
  status: TASK_STATUS.COMPLETED,
  start_time: roundToNearestMinutes(new Date(task.start_time)).toISOString(),
  end_time: roundToNearestMinutes(new Date(endTime)).toISOString(),
});
