/**
 * What deleting one task and deleting a routine group share. Both hide tasks
 * before the server answers, bring back only the ones that couldn't be deleted,
 * and download the lists once, after the last pending delete of either kind.
 */
import type { QueryClient, QueryKey } from "@tanstack/react-query";

import type { BaseTaskAPI } from "../types/task";
import { restoreTasks } from "../utils/restore-tasks";
import { taskKeys } from "./queries";

export const deleteTasksMutationKey = [
  { ...taskKeys.all[0], action: "delete" },
] as const;

const LAST_PENDING_DELETE = 1;

export const hideTasks = (
  queryClient: QueryClient,
  listsQuery: { queryKey: QueryKey },
  taskIds: number[],
) => {
  const previousLists = queryClient.getQueriesData<BaseTaskAPI[]>(listsQuery);

  queryClient.setQueriesData<BaseTaskAPI[]>(listsQuery, (tasks) =>
    tasks?.filter((task) => !taskIds.includes(task.id)),
  );

  const restoreHiddenTasks = () => {
    for (const [queryKey, previousTasks] of previousLists) {
      queryClient.setQueryData<BaseTaskAPI[]>(queryKey, (tasks) =>
        tasks && previousTasks
          ? restoreTasks(tasks, previousTasks, taskIds)
          : tasks,
      );
    }
  };

  return { restoreHiddenTasks };
};

export const refetchTasksAfterLastDelete = (queryClient: QueryClient) => {
  const pendingDeletes = queryClient.isMutating({
    mutationKey: deleteTasksMutationKey,
  });
  if (pendingDeletes > LAST_PENDING_DELETE) return;

  queryClient.invalidateQueries({ queryKey: taskKeys.all });
};
