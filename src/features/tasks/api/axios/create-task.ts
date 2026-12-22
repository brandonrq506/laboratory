import { TASKS_ENDPOINT, apiV1 } from "@/libs/axios";
import type { CompletedTaskAPI } from "../../types/completed-task";
import type { CompletedTaskPostPayload } from "../../types/completed-task-post-payload";

export const createTask = async (task: CompletedTaskPostPayload) => {
  const response = await apiV1.post<CompletedTaskAPI>(TASKS_ENDPOINT, task);
  return response.data;
};
