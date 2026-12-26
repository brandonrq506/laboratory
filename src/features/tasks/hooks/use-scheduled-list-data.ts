import { useQuery } from "@tanstack/react-query";

import type { ScheduledListQueryOptions } from "@/features/tasks/types/scheduled-list";
import type { ScheduledTaskAPI } from "@/features/tasks/types/task";

const STABLE_EMPTY_ARRAY: ScheduledTaskAPI[] = [];

/**
 * Source of truth for one scheduled-tasks list. `displayTasks` is `rawItems`
 * as-is; pages that render derived fields layer them on top.
 */
export const useScheduledListData = (
  listQueryOptions: ScheduledListQueryOptions,
) => {
  const listQuery = useQuery(listQueryOptions);

  const rawItems = listQuery.data ?? STABLE_EMPTY_ARRAY;

  return {
    listQueryOptions,
    rawItems,
    displayTasks: rawItems,
    isPending: listQuery.isPending,
    isError: listQuery.isError,
    refetch: listQuery.refetch,
  };
};
