/**
 * Leaves out what a pending change already altered. `optimisticMutation`
 * downloads it later, and doing it now would show it without that change.
 */
import type { QueryClient, QueryKey } from "@tanstack/react-query";

import { isAlteredByPendingChange } from "./optimistic-mutation";

export const invalidateQueries = (
  queryClient: QueryClient,
  ...queryKeys: { queryKey: QueryKey }[]
) =>
  Promise.all(
    queryKeys.map(({ queryKey }) =>
      queryClient.invalidateQueries({
        queryKey,
        predicate: ({ queryHash }) =>
          !isAlteredByPendingChange(queryClient, queryHash),
      }),
    ),
  );
