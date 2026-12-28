import { useMutation, useQueryClient } from "@tanstack/react-query";

import { createStartTask } from "../axios/create-start-task";
import { inProgressTasksQueryOptions } from "../queries";
import { invalidateQueries } from "@/utils/tanstack/helpers/invalidate-queries";

export const useCreateStartTask = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createStartTask,
    onSuccess: () => {
      invalidateQueries(queryClient, inProgressTasksQueryOptions());
    },
  });
};
