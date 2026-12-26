import {
  findWrap,
  lookupAnchorRawId,
} from "@/features/tasks/utils/anchor-lookup";
import {
  isWrapSortableId,
  parseWrapSortableId,
} from "@/features/routines/utils/wrap-sortable-id";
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

export type SingleMovePlan = {
  taskId: number;
  prevTaskId: number | null;
  nextTaskId: number | null;
};

export const planSingleMove = (
  rawItems: readonly ScheduledTaskAPI[],
  groupedItems: readonly ScheduledGroupedItem<ScheduledTaskAPI>[],
  activeId: number,
  prevItemId: SortableId | null,
): SingleMovePlan | null => {
  const nextRaw = moveTasksAfter(
    rawItems,
    [activeId],
    lookupAnchorRawId(prevItemId, groupedItems),
  );
  if (sameOrder(nextRaw, rawItems)) return null;

  const taskIndex = nextRaw.findIndex((t) => t.id === activeId);
  return {
    taskId: activeId,
    prevTaskId: nextRaw[taskIndex - 1]?.id ?? null,
    nextTaskId: nextRaw[taskIndex + 1]?.id ?? null,
  };
};

export type SpanMovePlan = {
  taskIds: number[];
  previousTaskId: number | null;
  nextTaskId: number | null;
};

export const planSpanMove = (
  rawItems: readonly ScheduledTaskAPI[],
  groupedItems: readonly ScheduledGroupedItem<ScheduledTaskAPI>[],
  activeWrapId: SortableId,
  prevItemId: SortableId | null,
): SpanMovePlan | null => {
  if (!isWrapSortableId(activeWrapId)) return null;
  const applicationId = parseWrapSortableId(activeWrapId);
  if (applicationId === null) return null;
  const wrap = findWrap(groupedItems, applicationId);
  if (!wrap) return null;

  const taskIds = wrap.absorbed_task_ids;
  const nextRaw = moveTasksAfter(
    rawItems,
    taskIds,
    lookupAnchorRawId(prevItemId, groupedItems),
  );
  if (sameOrder(nextRaw, rawItems)) return null;

  const firstTaskIndex = nextRaw.findIndex(({ id }) => taskIds.includes(id));
  return {
    taskIds,
    previousTaskId: nextRaw[firstTaskIndex - 1]?.id ?? null,
    nextTaskId: nextRaw[firstTaskIndex + taskIds.length]?.id ?? null,
  };
};
