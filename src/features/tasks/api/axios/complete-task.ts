import { TASKS_ENDPOINT, apiV1 } from "@/libs/axios";

export interface CompleteTaskInput {
  taskId: number;
  timestamp: string;
}

export const completeTask = async ({
  taskId,
  timestamp,
}: CompleteTaskInput) => {
  const URL = `${TASKS_ENDPOINT}/${taskId}/finish`;
  await apiV1.post(URL, { task: { end_time: timestamp } });
};
