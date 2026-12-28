import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createTask } from "../axios/create-task";
import { invalidateQueries } from "@/utils/tanstack/helpers/invalidate-queries";
import { taskKeys } from "../queries";

export const useCreateTask = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createTask,
    onSuccess: () => {
      invalidateQueries(queryClient, { queryKey: taskKeys.completedLists() });
    },
  });
};
