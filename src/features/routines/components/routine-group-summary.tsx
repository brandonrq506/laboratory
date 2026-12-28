import { DurationLabel } from "@/components/core/time/duration-label";
import { RoutineGroupName } from "./routine-group-name";
import { StartTimeLabel } from "@/components/core/time/start-time-label";
import { TaskCountLabel } from "./task-count-label";

import type { ScheduledTaskPreview } from "@/features/tasks/types/task";
import type { WrappedRoutineRenderCard } from "@/features/tasks/types/scheduled-list";

interface Props {
  item: WrappedRoutineRenderCard<ScheduledTaskPreview>;
}

export const RoutineGroupSummary = ({ item }: Props) => {
  // Safe: a wrap always absorbs at least MIN_TASKS_TO_WRAP tasks.
  const firstTask = item.absorbed_tasks[0];

  return (
    <div className="grow">
      <RoutineGroupName name={item.routine_name} />
      <div className="text-foreground-muted flex gap-2.5 text-xs">
        <TaskCountLabel count={item.absorbed_tasks.length} />
        <StartTimeLabel date={firstTask.expected_start_time} />
        <DurationLabel seconds={item.total_seconds} />
      </div>
    </div>
  );
};
