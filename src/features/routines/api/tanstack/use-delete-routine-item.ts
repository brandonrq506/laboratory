import { useMutation, useQueryClient } from "@tanstack/react-query";

import { deleteRoutineItem } from "../axios/delete-routine-item";
import { refreshRoutines } from "../../utils/refresh-routines";
import { removeById } from "@/utils/array/remove-by-id";
import { routineByIdQueryOptions } from "../queries";
import { snapshotQueries } from "@/utils/tanstack/helpers/snapshot-queries";

export const useDeleteRoutineItem = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteRoutineItem,
    onMutate: async ({ itemId, routineId }) => {
      const { queryKey } = routineByIdQueryOptions(routineId);

      await queryClient.cancelQueries({ queryKey });

      const { rollback } = snapshotQueries(queryClient, [queryKey]);

      queryClient.setQueryData(queryKey, (prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          routine_items: removeById(prev.routine_items, itemId),
        };
      });

      return { rollback };
    },
    onError: (_, __, context) => {
      context?.rollback();
    },
    onSettled: () => {
      refreshRoutines(queryClient);
    },
  });
};
