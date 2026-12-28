import type { BaseTaskAPI } from "../../types/task";
import { deleteTask } from "../axios/delete-task";
import { optimisticMutation } from "@/utils/tanstack/helpers/optimistic-mutation";
import { removeById } from "@/utils/array/remove-by-id";
import { taskKeys } from "../queries";
import { useMutation } from "@tanstack/react-query";

export const useDeleteTask = () =>
  useMutation(
    optimisticMutation({
      affectedKey: taskKeys.all,
      mutationFn: deleteTask,
      change: (queryClient, taskId) => {
        queryClient.setQueriesData<BaseTaskAPI[]>(
          { queryKey: taskKeys.lists() },
          (tasks) => removeById(tasks, taskId),
        );

        queryClient.removeQueries({ queryKey: taskKeys.detail(taskId) });
      },
    }),
  );
