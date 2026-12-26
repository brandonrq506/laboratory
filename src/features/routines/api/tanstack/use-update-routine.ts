import { useMutation, useQueryClient } from "@tanstack/react-query";

import { refreshRoutine } from "../../utils/refresh-routine";
import { updateRoutine } from "../axios/update-routine";

export const useUpdateRoutine = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateRoutine,
    onSuccess: (_, { routineId }) => {
      refreshRoutine(queryClient, routineId);
    },
  });
};
