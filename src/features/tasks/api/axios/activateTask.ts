import { TASKS_ENDPOINT, apiV1 } from "@/libs/axios";

export interface ActivateTaskInput {
  taskId: number;
  /** ISO8601 timestamp */
  timestamp: string;
}

export const activateTask = async ({
  taskId,
  timestamp,
}: ActivateTaskInput) => {
  const URL = `${TASKS_ENDPOINT}/${taskId}/activate`;
  await apiV1.post(URL, { timestamp });
};
