/**
 * Routines show each other's names: the ones they contain and the ones that use
 * them. After a change to those, this reloads every routine. The ones off
 * screen reload too, to be current when they open again.
 */
import { routineKeys, routineListQueryOptions } from "../api/queries";
import type { QueryClient } from "@tanstack/react-query";
import { invalidateQueries } from "@/utils/tanstack/helpers/invalidate-queries";

export const refreshRoutines = (queryClient: QueryClient) => {
  void queryClient.refetchQueries({
    queryKey: routineKeys.details(),
    type: "inactive",
  });

  return Promise.all([
    invalidateQueries(queryClient, { queryKey: routineKeys.all }),
    queryClient.refetchQueries(routineListQueryOptions()),
  ]);
};
