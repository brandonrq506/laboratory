import { useMutation, useQueryClient } from "@tanstack/react-query";

import { createScheduledTask } from "../axios/create-scheduled-task";
import { taskKeys } from "../queries";

export const useCreateScheduledTask = () => {
  const queryClient = useQueryClient();

  return useMutation({
    scope: { id: "task-order" },
    mutationFn: createScheduledTask,

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: taskKeys.scheduledLists(),
      });
    },
  });
};
