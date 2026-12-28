import { useMutation, useQueryClient } from "@tanstack/react-query";

import { routineByIdQueryOptions, routineListQueryOptions } from "../queries";
import { deleteRoutine } from "../axios/delete-routine";
import { invalidateQueries } from "@/utils/tanstack/helpers/invalidate-queries";
import { refreshRoutines } from "../../utils/refresh-routines";
import { removeById } from "@/utils/array/remove-by-id";

export const useDeleteRoutine = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteRoutine,
    onSuccess: (_, routineId) => {
      queryClient.setQueryData(
        routineListQueryOptions().queryKey,
        (prev) => prev && removeById(prev, routineId),
      );
      queryClient.removeQueries(routineByIdQueryOptions(routineId));
      refreshRoutines(queryClient);
    },
    onError: (_, routineId) =>
      invalidateQueries(queryClient, routineByIdQueryOptions(routineId)),
  });
};
