import { deleteTasks } from "../axios/delete-tasks";
import { optimisticMutation } from "@/utils/tanstack/helpers/optimistic-mutation";
import { taskKeys } from "../queries";
import { useMutation } from "@tanstack/react-query";

import type { ScheduledListQueryOptions } from "@/features/tasks/types/scheduled-list";

export const useDeleteTasks = ({ queryKey }: ScheduledListQueryOptions) =>
  useMutation(
    optimisticMutation({
      affectedKey: taskKeys.all,
      mutationFn: deleteTasks,
      change: (queryClient, { task_ids }) => {
        queryClient.setQueryData(queryKey, (tasks) =>
          tasks?.filter(({ id }) => !task_ids.includes(id)),
        );
      },
    }),
  );
