import { useMutation, useQueryClient } from "@tanstack/react-query";

import { applyRoutine } from "../axios/apply-routine";
import { invalidateQueries } from "@/utils/tanstack/helpers/invalidate-queries";
import { taskKeys } from "@/features/tasks/api/queries";

export const useApplyRoutine = () => {
  const queryClient = useQueryClient();

  return useMutation({
    scope: { id: "task-order" },
    mutationFn: applyRoutine,
    onSuccess: () => {
      invalidateQueries(queryClient, { queryKey: taskKeys.lists() });
    },
  });
};
