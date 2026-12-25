import { useMutation, useQueryClient } from "@tanstack/react-query";

import {
  deleteTasksMutationKey,
  hideTasks,
  refetchTasksAfterLastDelete,
} from "../task-deletion";
import { deleteTask } from "../axios/delete-task";
import { snapshotQueries } from "@/utils/tanstack/helpers";
import { taskKeys } from "../queries";

export const useDeleteTask = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: deleteTasksMutationKey,
    mutationFn: deleteTask,
    onMutate: async (taskId) => {
      const listsQuery = { queryKey: taskKeys.lists() };
      const detailQuery = { queryKey: taskKeys.detail(taskId) };

      await queryClient.cancelQueries(listsQuery);
      await queryClient.cancelQueries(detailQuery);

      const { rollback: restoreDetail } = snapshotQueries(queryClient, [
        detailQuery.queryKey,
      ]);

      // Remove task from all lists optimistically
      const { restoreHiddenTasks } = hideTasks(queryClient, listsQuery, [
        taskId,
      ]);

      // Remove task detail cache
      queryClient.removeQueries({ queryKey: taskKeys.detail(taskId) });

      return { restoreDetail, restoreHiddenTasks };
    },
    onError: (_, __, context) => {
      context?.restoreHiddenTasks();
      context?.restoreDetail();
    },
    onSettled: () => {
      // Invalidate all task queries since we don't know the lists this task belongs to
      refetchTasksAfterLastDelete(queryClient);
    },
  });
};
