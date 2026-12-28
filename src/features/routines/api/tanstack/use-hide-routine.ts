import { useMutation, useQueryClient } from "@tanstack/react-query";

import { hideRoutine } from "../axios/hide-routine";
import { refreshRoutine } from "../../utils/refresh-routine";
import { routineByIdQueryOptions } from "../queries";
import { snapshotQueries } from "@/utils/tanstack/helpers/snapshot-queries";

export const useHideRoutine = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: hideRoutine,
    onMutate: async (routineId) => {
      const singleKey = routineByIdQueryOptions(routineId).queryKey;

      await queryClient.cancelQueries({ queryKey: singleKey });

      const { rollback } = snapshotQueries(queryClient, [singleKey]);

      // Optimistically update routine detail cache
      queryClient.setQueryData(singleKey, (prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          hidden_at: new Date().toISOString(),
        };
      });

      return { rollback };
    },
    onError: (_, __, context) => {
      context?.rollback();
    },
    onSettled: (_, __, routineId) => {
      refreshRoutine(queryClient, routineId);
    },
  });
};
