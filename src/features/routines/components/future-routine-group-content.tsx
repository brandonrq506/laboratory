import { ConfirmDeleteRoutineGroup } from "./confirm-delete-routine-group";
import { Fragment } from "react/jsx-runtime";
import { RoutineGroupExpandToggle } from "./routine-group-expand-toggle";
import { RoutineGroupSummary } from "./routine-group-summary";

import { useDeleteTasks } from "@/features/tasks/api/tanstack/use-delete-tasks";
import { useFutureTasksQueryOptions } from "@/features/tasks/hooks/use-future-tasks-query-options";

import type { ScheduledTaskPreview } from "@/features/tasks/types/task";
import type { WrappedRoutineRenderCard } from "@/features/tasks/types/scheduled-list";

interface Props {
  item: WrappedRoutineRenderCard<ScheduledTaskPreview>;
  onToggleExpanded: (routineApplicationId: number) => void;
}

export const FutureRoutineGroupContent = ({
  item,
  onToggleExpanded,
}: Props) => {
  const { mutate: deleteTasks } = useDeleteTasks(useFutureTasksQueryOptions());

  return (
    <Fragment>
      <RoutineGroupSummary item={item} />
      {/* Intentionally delete the entire absorbed group, including unrelated tasks. */}
      <ConfirmDeleteRoutineGroup
        routineName={item.routine_name}
        onDelete={() => deleteTasks({ task_ids: item.absorbed_task_ids })}
      />
      <RoutineGroupExpandToggle
        routineApplicationId={item.routine_application_id}
        routineName={item.routine_name}
        expanded={item.expanded}
        onToggle={onToggleExpanded}
      />
    </Fragment>
  );
};
