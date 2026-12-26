import {
  routineByIdQueryOptions,
  routineKeys,
  routineListQueryOptions,
} from "../api/queries";
import type { QueryClient } from "@tanstack/react-query";

/** Reloads a routine, and the routine list even when it is off screen. */
export const refreshRoutine = (queryClient: QueryClient, routineId: number) =>
  Promise.all([
    queryClient.invalidateQueries(routineByIdQueryOptions(routineId)),
    queryClient.invalidateQueries({ queryKey: routineKeys.lists() }),
    queryClient.refetchQueries(routineListQueryOptions()),
  ]);
