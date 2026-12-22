import { TASKS_ENDPOINT, apiV1 } from "@/libs/axios";
import type { InProgressTaskAPI } from "../../types/in-progress-task";
import type { TASK_STATUS } from "../../types/task-status";
import type { TaskEditableColumns } from "../../types/task-editable-columns";

interface Props extends Pick<
  TaskEditableColumns,
  "activity_id" | "start_time"
> {
  status: typeof TASK_STATUS.IN_PROGRESS;
}

export const createStartTask = async (partialTask: Props) => {
  const URL = `${TASKS_ENDPOINT}/create_and_start`;

  const response = await apiV1.post<InProgressTaskAPI>(URL, {
    ...partialTask,
  });

  return response.data;
};
