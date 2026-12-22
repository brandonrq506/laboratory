import { DeleteRoutineGroupButton } from "./delete-routine-group-button";
import { Fragment } from "react/jsx-runtime";
import { RoutineGroupExpandToggle } from "./routine-group-expand-toggle";
import { RoutineGroupSummary } from "./routine-group-summary";

import { timerScheduledTasksQueryOptions } from "@/features/tasks/api/queries";
import { useDeleteTasks } from "@/features/tasks/api/tanstack/use-delete-tasks";

import type { ScheduledTaskWithEST } from "@/features/tasks/types/task";
import type { WrappedRoutineRenderCard } from "@/features/tasks/types/scheduled-list";

interface Props {
  item: WrappedRoutineRenderCard<ScheduledTaskWithEST>;
  onToggleExpanded: (routineApplicationId: number) => void;
}

export const TimerRoutineGroupContent = ({ item, onToggleExpanded }: Props) => {
  const { mutate: deleteTasks } = useDeleteTasks(
    timerScheduledTasksQueryOptions(),
  );

  return (
    <Fragment>
      <RoutineGroupSummary item={item} />
      {/* Intentionally delete the entire absorbed group, including unrelated tasks. */}
      <DeleteRoutineGroupButton
        routineName={item.routine_name}
        onClick={() => deleteTasks({ task_ids: item.absorbed_task_ids })}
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
