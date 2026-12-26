import { taskKeys, timerScheduledTasksQueryOptions } from "../queries";
import { deleteScheduledTasks } from "../axios/delete-scheduled-tasks";
import { optimisticMutation } from "@/utils/tanstack/helpers";
import { useMutation } from "@tanstack/react-query";

export const useDeleteScheduledTasks = () =>
  useMutation(
    optimisticMutation({
      affectedKey: taskKeys.all,
      mutationFn: deleteScheduledTasks,
      change: (queryClient) => {
        queryClient.setQueryData(
          timerScheduledTasksQueryOptions().queryKey,
          [],
        );
      },
    }),
  );
