import { TASKS_ENDPOINT, apiV1 } from "@/libs/axios";
import type { TaskAPI, TaskPatchPayload } from "../../types/task";

type Props = {
  task: TaskPatchPayload;
  taskId: number;
};

export const updateTask = async ({ taskId, task }: Props) => {
  const URL = `${TASKS_ENDPOINT}/${taskId}`;

  const response = await apiV1.patch<TaskAPI>(URL, task);
  return response.data;
};
