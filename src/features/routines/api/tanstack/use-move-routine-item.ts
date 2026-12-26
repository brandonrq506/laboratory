import { useMutation, useQueryClient } from "@tanstack/react-query";

import { moveRoutineItem } from "../axios/move-routine-item";
import { refreshRoutine } from "../../utils/refresh-routine";

export const useMoveRoutineItem = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: moveRoutineItem,
    onSettled: (_, __, { routine_id }) =>
      refreshRoutine(queryClient, routine_id),
  });
};
