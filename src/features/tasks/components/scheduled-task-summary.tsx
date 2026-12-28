import { Dot } from "@/components/core/dot/dot";
import { DurationLabel } from "@/components/core/time/duration-label";
import { StartTimeLabel } from "@/components/core/time/start-time-label";
import { TaskNotePreview } from "./task-note-preview";

import { getColorByName } from "@/features/colors/utils/get-color-by-name";

import type { ScheduledTaskPreview } from "../types/task";

interface Props {
  task: ScheduledTaskPreview;
}

export const ScheduledTaskSummary = ({ task }: Props) => {
  const color = getColorByName(task.activity.category.color);

  return (
    <>
      <div className="flex items-center gap-1.5">
        <Dot sizeStyles="size-2" colorStyles={color.fillClass} />
        <p className="text-sm font-semibold">{task.activity.name}</p>
      </div>
      <div className="text-foreground-muted flex gap-2.5 text-xs whitespace-nowrap">
        <StartTimeLabel date={task.expected_start_time} />
        <DurationLabel seconds={task.expected_seconds} />
        <TaskNotePreview note={task.note} />
      </div>
    </>
  );
};
