import type { BaseTaskAPI, TaskAPI } from "../../types/task";
import { taskByIdQueryOptions, taskKeys } from "../queries";
import { optimisticMutation } from "@/utils/tanstack/helpers/optimistic-mutation";
import { updateTask } from "../axios/update-task";
import { useMutation } from "@tanstack/react-query";

export const useUpdateTask = () =>
  useMutation(
    optimisticMutation({
      affectedKey: taskKeys.all,
      mutationFn: updateTask,
      change: (queryClient, { task: edit, taskId }) => {
        queryClient.setQueriesData<BaseTaskAPI[]>(
          { queryKey: taskKeys.lists() },
          (tasks) =>
            tasks?.map((task) =>
              task.id === taskId ? { ...task, ...edit } : task,
            ),
        );

        queryClient.setQueryData(
          taskByIdQueryOptions(taskId).queryKey,
          (task) => task && ({ ...task, ...edit } as TaskAPI),
        );
      },
    }),
  );
