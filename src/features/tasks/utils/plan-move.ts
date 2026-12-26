import {
  lookupAnchorRawId,
  lookupRawIds,
} from "@/features/tasks/utils/anchor-lookup";
import { moveTasksAfter } from "@/features/tasks/utils/move-tasks-after";

import type {
  ScheduledGroupedItem,
  SortableId,
} from "@/features/tasks/types/scheduled-list";
import type { ScheduledTaskAPI } from "@/features/tasks/types/task";

export const sameOrder = (
  a: readonly ScheduledTaskAPI[],
  b: readonly ScheduledTaskAPI[],
): boolean => {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) {
    if (a[i].id !== b[i].id) return false;
  }
  return true;
};

export const planMove = (
  rawItems: readonly ScheduledTaskAPI[],
  groupedItems: readonly ScheduledGroupedItem<ScheduledTaskAPI>[],
  activeId: SortableId,
  prevItemId: SortableId | null,
) => {
  const taskIds = lookupRawIds(activeId, groupedItems);
  const nextRaw = moveTasksAfter(
    rawItems,
    taskIds,
    lookupAnchorRawId(prevItemId, groupedItems),
  );

  if (sameOrder(nextRaw, rawItems)) return null;

  const firstTaskIndex = nextRaw.findIndex(({ id }) => taskIds.includes(id));

  return {
    task_ids: taskIds,
    previous_task_id: nextRaw[firstTaskIndex - 1]?.id ?? null,
    next_task_id: nextRaw[firstTaskIndex + taskIds.length]?.id ?? null,
  };
};
