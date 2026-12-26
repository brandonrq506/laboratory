import {
  CARD_TYPE,
  type ScheduledGroupedItem,
  type SortableId,
  type WrappedRoutineCard,
} from "@/features/tasks/types/scheduled-list";
import { parseWrapSortableId } from "@/features/routines/utils/wrap-sortable-id";

import type { ScheduledTaskAPI } from "@/features/tasks/types/task";

export const findWrap = (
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

export const lookupAnchorRawId = (
  prevItemId: SortableId | null,
  groupedItems: readonly ScheduledGroupedItem<ScheduledTaskAPI>[],
): number | null => {
  if (prevItemId === null) return null;
  if (typeof prevItemId === "number") return prevItemId;
  const applicationId = parseWrapSortableId(prevItemId);
  if (applicationId === null) return null;
  const wrap = findWrap(groupedItems, applicationId);
  if (!wrap || wrap.absorbed_task_ids.length === 0) return null;
  return wrap.absorbed_task_ids[wrap.absorbed_task_ids.length - 1];
};
