import {
  CARD_TYPE,
  type ScheduledGroupedItem,
  type SortableId,
  type WrappedRoutineCard,
} from "@/features/tasks/types/scheduled-list";
import { parseWrapSortableId } from "@/features/routines/utils/wrap-sortable-id";

import type { ScheduledTaskAPI } from "@/features/tasks/types/task";

const findWrap = (
  groupedItems: readonly ScheduledGroupedItem<ScheduledTaskAPI>[],
  applicationId: number,
): WrappedRoutineCard<ScheduledTaskAPI> | null => {
  for (const item of groupedItems) {
    if (
      item.kind === CARD_TYPE.WRAP &&
      item.routine_application_id === applicationId
    ) {
      return item;
    }
  }
  return null;
};

export const lookupRawIds = (
  itemId: SortableId,
  groupedItems: readonly ScheduledGroupedItem<ScheduledTaskAPI>[],
): number[] => {
  if (typeof itemId === "number") return [itemId];

  const applicationId = parseWrapSortableId(itemId);
  if (applicationId === null) return [];

  return findWrap(groupedItems, applicationId)?.absorbed_task_ids ?? [];
};

export const lookupAnchorRawId = (
  prevItemId: SortableId | null,
  groupedItems: readonly ScheduledGroupedItem<ScheduledTaskAPI>[],
): number | null => {
  if (prevItemId === null) return null;

  return lookupRawIds(prevItemId, groupedItems).at(-1) ?? null;
};
