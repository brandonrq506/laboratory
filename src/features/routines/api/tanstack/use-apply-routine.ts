import { useMutation, useQueryClient } from "@tanstack/react-query";

import { applyRoutine } from "../axios/apply-routine";
import { taskKeys } from "@/features/tasks/api/queries";

export const useApplyRoutine = () => {
  const queryClient = useQueryClient();

  return useMutation({
    scope: { id: "task-order" },
    mutationFn: applyRoutine,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: taskKeys.lists() });
    },
  });
};
