import { TASKS_ENDPOINT, apiV1 } from "@/libs/axios";
import type { InProgressTaskAPI } from "../../types/in-progress-task";

export const startTask = async (task: InProgressTaskAPI) => {
  const URL = `${TASKS_ENDPOINT}/${task.id}`;

  const response = await apiV1.patch<InProgressTaskAPI>(URL, task);
  return response.data;
};
