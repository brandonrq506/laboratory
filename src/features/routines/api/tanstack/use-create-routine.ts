import { useMutation, useQueryClient } from "@tanstack/react-query";

import { createRoutine } from "../axios/create-routine";
import { routineKeys } from "../queries";

export const useCreateRoutine = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createRoutine,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: routineKeys.lists() });
    },
  });
};
