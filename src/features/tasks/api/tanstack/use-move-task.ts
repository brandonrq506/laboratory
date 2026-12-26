import { moveTask } from "../axios/move-task";
import { moveTasksAfter } from "../../utils/move-tasks-after";
import { optimisticMutation } from "@/utils/tanstack/helpers";
import { taskKeys } from "../queries";
import { useMutation } from "@tanstack/react-query";

import type { ScheduledListQueryOptions } from "@/features/tasks/types/scheduled-list";

export const useMoveTask = ({ queryKey }: ScheduledListQueryOptions) =>
  useMutation(
    optimisticMutation({
      affectedKey: taskKeys.all,
      mutationFn: moveTask,
      change: (queryClient, { taskId, prevTaskId }) => {
        queryClient.setQueryData(
          queryKey,
          (tasks) => tasks && moveTasksAfter(tasks, [taskId], prevTaskId),
        );
      },
    }),
  );
