import { TASKS_ENDPOINT, apiV1 } from "@/libs/axios";
import type { CompletedTaskAPI } from "../../types/completed-task";

export const completeTask = async (task: CompletedTaskAPI) => {
  const URL = `${TASKS_ENDPOINT}/${task.id}`;

  const response = await apiV1.patch<CompletedTaskAPI>(URL, task);
  return response.data;
};
