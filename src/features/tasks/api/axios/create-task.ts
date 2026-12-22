import type {
  CompletedTaskAPI,
  CompletedTaskPostPayload,
} from "../../types/task";
import { TASKS_ENDPOINT, apiV1 } from "@/libs/axios";

export const createTask = async (task: CompletedTaskPostPayload) => {
  const response = await apiV1.post<CompletedTaskAPI>(TASKS_ENDPOINT, task);
  return response.data;
};
