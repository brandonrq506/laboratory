import { useMutation, useQueryClient } from "@tanstack/react-query";

import { deleteRoutineItem } from "../axios/delete-routine-item";
import { refreshRoutine } from "../../utils/refresh-routine";
import { removeById } from "@/utils/array";
import { routineByIdQueryOptions } from "../queries";
import { snapshotQueries } from "@/utils/tanstack/helpers";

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
    onSettled: (_, __, { routineId }) => {
      refreshRoutine(queryClient, routineId);
    },
  });
};
