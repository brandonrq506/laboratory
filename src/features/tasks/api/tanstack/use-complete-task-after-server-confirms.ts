/**
 * Completes the Task in progress, but leaves the screen as it is until the server has saved it.
 * `useCompleteTask` updates the screen right away instead.
 */
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { completeInProgressTask } from "../orchestrator";
import { completeTask } from "../axios/complete-task";
import { invalidateQueries } from "@/utils/tanstack/helpers/invalidate-queries";
import { taskKeys } from "../queries";

export const useCompleteTaskAfterServerConfirms = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: taskKeys.all,
    mutationFn: completeTask,
    onSuccess: (task) => {
      completeInProgressTask({ qc: queryClient, task });
      void invalidateQueries(queryClient, { queryKey: taskKeys.all });
    },
  });
};
