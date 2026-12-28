import { moveTasks } from "../axios/move-tasks";
import { moveTasksAfter } from "../../utils/move-tasks-after";
import { optimisticMutation } from "@/utils/tanstack/helpers/optimistic-mutation";
import { taskKeys } from "../queries";
import { useMutation } from "@tanstack/react-query";

import type { ScheduledListQueryOptions } from "@/features/tasks/types/scheduled-list";

export const useMoveTasks = ({ queryKey }: ScheduledListQueryOptions) =>
  useMutation(
    optimisticMutation({
      affectedKey: taskKeys.all,
      mutationFn: moveTasks,
      change: (queryClient, { task_ids, previous_task_id }) => {
        queryClient.setQueryData(
          queryKey,
          (tasks) => tasks && moveTasksAfter(tasks, task_ids, previous_task_id),
        );
      },
    }),
  );
