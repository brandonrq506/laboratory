/**
 * Completes the Task in progress once the server has saved it, for screens that wait for the
 * answer. `useCompleteTask` completes it right away.
 */
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { completeInProgressTask } from "../orchestrator";
import { completeTask } from "../axios/complete-task";
import { invalidateQueries } from "@/utils/tanstack/helpers";
import { taskKeys } from "../queries";

export const useCompleteTaskWhenSaved = () => {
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
