import type { QueryClient, QueryKey } from "@tanstack/react-query";

export interface CacheSnapshot {
  rollback: () => void;
}

type SnapshotQueriesFn = (
  queryClient: QueryClient,
  queryKeys: QueryKey[],
) => CacheSnapshot;

export const snapshotQueries: SnapshotQueriesFn = (queryClient, queryKeys) => {
  const entries = queryKeys.flatMap((queryKey) =>
    queryClient.getQueriesData({ queryKey }),
  );

  const rollback = () => {
    for (const [queryKey, value] of entries) {
      queryClient.setQueryData(queryKey, value);
    }
  };
  return { rollback };
};
