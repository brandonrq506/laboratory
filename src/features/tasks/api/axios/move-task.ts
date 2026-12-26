import { TASKS_ENDPOINT, apiV1 } from "@/libs/axios";

type Props = {
  taskId: number;
  prevTaskId: number | null;
  nextTaskId: number | null;
};

const URL = `${TASKS_ENDPOINT}/move_drag`;

export const moveTask = async ({ taskId, prevTaskId, nextTaskId }: Props) => {
  await apiV1.patch(URL, {
    task_id: taskId,
    previous_task_id: prevTaskId,
    next_task_id: nextTaskId,
  });
};
