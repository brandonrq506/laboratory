import { TASKS_ENDPOINT, apiV1 } from "@/libs/axios";

interface Props {
  task_ids: number[];
  previous_task_id: number | null;
  next_task_id: number | null;
}

const URL = `${TASKS_ENDPOINT}/span_moves`;

export const moveTasks = async ({
  task_ids,
  previous_task_id,
  next_task_id,
}: Props) => {
  await apiV1.post(URL, {
    task_ids,
    previous_task_id,
    next_task_id,
  });
};
