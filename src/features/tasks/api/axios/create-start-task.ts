import type {
  InProgressTaskAPI,
  TASK_STATUS,
  TaskEditableColumns,
} from "../../types/task";
import { TASKS_ENDPOINT, apiV1 } from "@/libs/axios";

interface Props
  extends
    Pick<TaskEditableColumns, "activity_id" | "start_time">,
    Partial<Pick<TaskEditableColumns, "expected_seconds">> {
  status: typeof TASK_STATUS.IN_PROGRESS;
}

export const createStartTask = async (partialTask: Props) => {
  const URL = `${TASKS_ENDPOINT}/create_and_start`;

  const response = await apiV1.post<InProgressTaskAPI>(URL, {
    ...partialTask,
  });

  return response.data;
};
