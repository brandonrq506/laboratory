/**
 * Shows a change before the server answers. Changes that are pending together
 * form a group, which keeps the original data of each query they altered. When
 * one fails, the originals go back and the other changes are applied again.
 * Everything affected is downloaded once, after the last change finishes.
 *
 * `change` can run more than once, so it only reads the cache and its variables.
 * Hooks that change the same data share one `affectedKey`.
 */
import {
  type MutationFunction,
  type QueryClient,
  type QueryKey,
  hashKey,
  mutationOptions,
} from "@tanstack/react-query";

interface CachedQuery {
  queryKey: QueryKey;
  data: unknown;
}

type QueriesByHash = Map<string, CachedQuery>;

interface ChangeGroup {
  affectedKey: QueryKey;
  originalQueries: QueriesByHash;
  replays: (() => void)[];
}

type GroupsByAffectedKey = Map<string, ChangeGroup>;

const groupsByClient = new WeakMap<QueryClient, GroupsByAffectedKey>();

const downloadAgain = (queryClient: QueryClient, queryKey: QueryKey) => {
  void queryClient.cancelQueries({ queryKey, type: "active" });
  void queryClient.invalidateQueries({ queryKey });
};

const closeFinishedGroups = (
  queryClient: QueryClient,
  groups: GroupsByAffectedKey,
) => {
  for (const [id, { affectedKey }] of groups) {
    const hasPendingChanges =
      queryClient.isMutating({ mutationKey: affectedKey }) > 0;

    if (!hasPendingChanges) {
      groups.delete(id);
      downloadAgain(queryClient, affectedKey);
    }
  }
};

const startTrackingGroups = (queryClient: QueryClient) => {
  const groups: GroupsByAffectedKey = new Map();
  groupsByClient.set(queryClient, groups);
  queryClient
    .getMutationCache()
    .subscribe(() => closeFinishedGroups(queryClient, groups));

  return groups;
};

const joinGroup = (queryClient: QueryClient, affectedKey: QueryKey) => {
  const groups =
    groupsByClient.get(queryClient) ?? startTrackingGroups(queryClient);
  const id = hashKey(affectedKey);
  const group: ChangeGroup = groups.get(id) ?? {
    affectedKey,
    originalQueries: new Map(),
    replays: [],
  };
  groups.set(id, group);

  return group;
};

const readQueries = (
  queryClient: QueryClient,
  queryKey: QueryKey,
): QueriesByHash =>
  new Map(
    queryClient
      .getQueriesData({ queryKey })
      .map(([key, data]) => [hashKey(key), { queryKey: key, data }]),
  );

const applyAndKeepOriginals = (
  queryClient: QueryClient,
  { affectedKey, originalQueries }: ChangeGroup,
  applyChange: () => void,
) => {
  const before = readQueries(queryClient, affectedKey);
  applyChange();
  const after = readQueries(queryClient, affectedKey);

  for (const [hash, { queryKey }] of [...before, ...after]) {
    const dataBefore = before.get(hash)?.data;
    const isAltered = after.get(hash)?.data !== dataBefore;

    if (isAltered && !originalQueries.has(hash))
      originalQueries.set(hash, { queryKey, data: dataBefore });
  }
};

const undoChange = (
  queryClient: QueryClient,
  group: ChangeGroup,
  failedChange: () => void,
) => {
  group.replays = group.replays.filter((replay) => replay !== failedChange);

  for (const { queryKey, data } of group.originalQueries.values()) {
    const wasCreatedByAChange = data === undefined;

    if (wasCreatedByAChange)
      void queryClient.resetQueries({ queryKey, exact: true });
    else queryClient.setQueryData(queryKey, data);
  }

  group.replays.forEach((replay) =>
    applyAndKeepOriginals(queryClient, group, replay),
  );
};

export const isAlteredByPendingChange = (
  queryClient: QueryClient,
  queryHash: string,
) =>
  [...(groupsByClient.get(queryClient)?.values() ?? [])].some(
    ({ originalQueries }) => originalQueries.has(queryHash),
  );

interface OptimisticMutationOptions<TData, TVariables> {
  affectedKey: QueryKey;
  mutationFn: MutationFunction<TData, TVariables>;
  change: (queryClient: QueryClient, variables: TVariables) => void;
}

export const optimisticMutation = <TData, TVariables>({
  affectedKey,
  mutationFn,
  change,
}: OptimisticMutationOptions<TData, TVariables>) =>
  mutationOptions({
    mutationKey: affectedKey,
    mutationFn,
    onMutate: (variables: TVariables, { client }) => {
      const group = joinGroup(client, affectedKey);
      const applyChange = () => change(client, variables);

      applyAndKeepOriginals(client, group, applyChange);
      group.replays.push(applyChange);
      void client.cancelQueries({
        queryKey: affectedKey,
        predicate: ({ queryHash }) => group.originalQueries.has(queryHash),
      });

      return { undo: () => undoChange(client, group, applyChange) };
    },
    onError: (_, __, result) => result?.undo(),
  });
