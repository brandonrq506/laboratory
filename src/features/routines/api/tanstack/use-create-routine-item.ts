import { useMutation, useQueryClient } from "@tanstack/react-query";

import { createRoutineItem } from "../axios/create-routine-item";
import { refreshRoutine } from "../../utils/refresh-routine";

export const useCreateRoutineItem = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createRoutineItem,
    onSuccess: (_, { routineId }) => {
      refreshRoutine(queryClient, routineId);
    },
  });
};
