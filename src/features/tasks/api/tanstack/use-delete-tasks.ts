import { useMutation, useQueryClient } from "@tanstack/react-query";

import {
  deleteTasksMutationKey,
  hideTasks,
  refetchTasksAfterLastDelete,
} from "../task-deletion";
import { deleteTasks } from "../axios/delete-tasks";

import type { ScheduledListQueryOptions } from "@/features/tasks/types/scheduled-list";

export const useDeleteTasks = (listQueryOptions: ScheduledListQueryOptions) => {
  const queryClient = useQueryClient();
  const { queryKey } = listQueryOptions;

  return useMutation({
    mutationKey: deleteTasksMutationKey,
    mutationFn: deleteTasks,
    onMutate: async ({ task_ids }) => {
      await queryClient.cancelQueries({ queryKey });

      return hideTasks(queryClient, { queryKey }, task_ids);
    },
    onError: (_, __, context) => {
      context?.restoreHiddenTasks();
    },
    onSettled: () => {
      refetchTasksAfterLastDelete(queryClient);
    },
  });
};
