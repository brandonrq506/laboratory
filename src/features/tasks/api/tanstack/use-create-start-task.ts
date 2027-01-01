import { useMutation, useQueryClient } from "@tanstack/react-query";

import { createStartTask } from "../axios/create-start-task";
import { inProgressTasksQueryOptions } from "../queries";

const { queryKey } = inProgressTasksQueryOptions();

export const useCreateStartTask = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createStartTask,
    onSuccess: async (startedTask) => {
      await queryClient.cancelQueries({ queryKey });
      queryClient.setQueryData(queryKey, [startedTask]);
    },
  });
};
