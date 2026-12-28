import {
  type CompletedTaskAPI,
  type InProgressTaskAPI,
  TASK_STATUS,
} from "@/features/tasks/types/task";
import { calculateTimesOnCompletion } from "./calculate-times-on-completion";

export const toTaskCompletedNow = (
  task: InProgressTaskAPI,
): CompletedTaskAPI => ({
  ...task,
  status: TASK_STATUS.COMPLETED,
  ...calculateTimesOnCompletion(task.start_time),
});
