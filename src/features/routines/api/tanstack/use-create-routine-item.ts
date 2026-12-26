import { useMutation, useQueryClient } from "@tanstack/react-query";

import { createRoutineItem } from "../axios/create-routine-item";
import { refreshRoutines } from "../../utils/refresh-routines";

export const useCreateRoutineItem = () => {
  const queryClient = useQueryClient();

  return useMutation({
    scope: { id: "routine-item-order" },
    mutationFn: createRoutineItem,
    onSuccess: () => {
      refreshRoutines(queryClient);
    },
  });
};
