import { useMoveTask } from "@/features/tasks/api/tanstack/use-move-task";
import { useMoveTasks } from "@/features/tasks/api/tanstack/use-move-tasks";

import { planSingleMove, planSpanMove } from "@/features/tasks/utils/plan-move";
import { isWrapSortableId } from "@/features/routines/utils/wrap-sortable-id";

import type {
  ScheduledGroupedItem,
  ScheduledListSource,
  SortableId,
} from "@/features/tasks/types/scheduled-list";
import type { ScheduledTaskAPI } from "@/features/tasks/types/task";

interface Args {
  source: Pick<
    ScheduledListSource<ScheduledTaskAPI>,
    "listQueryOptions" | "rawItems"
  >;
  groupedItems: readonly ScheduledGroupedItem<ScheduledTaskAPI>[];
}

export const useScheduledMutationOps = ({ source, groupedItems }: Args) => {
  const { listQueryOptions, rawItems } = source;
  const { mutate: moveTask } = useMoveTask(listQueryOptions);
  const { mutate: moveTasks } = useMoveTasks(listQueryOptions);

  const performMove = (activeId: SortableId, prevItemId: SortableId | null) => {
    if (isWrapSortableId(activeId)) {
      const plan = planSpanMove(rawItems, groupedItems, activeId, prevItemId);
      if (!plan) return;
      moveTasks({
        task_ids: plan.taskIds,
        previous_task_id: plan.previousTaskId,
        next_task_id: plan.nextTaskId,
      });
      return;
    }
    const plan = planSingleMove(rawItems, groupedItems, activeId, prevItemId);
    if (plan) moveTask(plan);
  };

  return { performMove };
};
