import { useMutation, useQueryClient } from "@tanstack/react-query";

import { createRoutineItem } from "../axios/create-routine-item";
import { refreshRoutine } from "../../utils/refresh-routine";

export const useCreateRoutineItem = () => {
  const queryClient = useQueryClient();

  return useMutation({
    scope: { id: "routine-item-order" },
    mutationFn: createRoutineItem,
    onSuccess: (_, { routineId }) => {
      refreshRoutine(queryClient, routineId);
    },
  });
};
