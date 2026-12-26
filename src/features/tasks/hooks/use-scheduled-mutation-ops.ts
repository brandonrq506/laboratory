import { useMoveTasks } from "@/features/tasks/api/tanstack/use-move-tasks";

import { planMove } from "@/features/tasks/utils/plan-move";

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
  const { mutate: moveTasks } = useMoveTasks(listQueryOptions);

  const performMove = (activeId: SortableId, prevItemId: SortableId | null) => {
    const plan = planMove(rawItems, groupedItems, activeId, prevItemId);
    if (plan) moveTasks(plan);
  };

  return { performMove };
};
