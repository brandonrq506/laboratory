import { useMutation, useQueryClient } from "@tanstack/react-query";

import { refreshRoutines } from "../../utils/refresh-routines";
import { updateRoutine } from "../axios/update-routine";

export const useUpdateRoutine = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateRoutine,
    onSuccess: () => {
      refreshRoutines(queryClient);
    },
  });
};
