import { useMutation, useQueryClient } from "@tanstack/react-query";

import {
  routineByIdQueryOptions,
  routineKeys,
  routineListQueryOptions,
} from "../queries";
import { deleteRoutine } from "../axios/delete-routine";
import { removeById } from "@/utils/array";

export const useDeleteRoutine = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteRoutine,
    onSuccess: (_, routineId) => {
      queryClient.setQueryData(
        routineListQueryOptions().queryKey,
        (prev) => prev && removeById(prev, routineId),
      );
      queryClient.invalidateQueries({ queryKey: routineKeys.lists() });
      queryClient.removeQueries(routineByIdQueryOptions(routineId));
    },
  });
};
