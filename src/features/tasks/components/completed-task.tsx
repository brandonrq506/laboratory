import { Link, type LinkProps } from "@tanstack/react-router";
import { Card } from "@/components/layout/card";
import type { CompletedTaskAPI } from "../types/task";
import { DeleteTaskButton } from "./delete-task-button";
import { Dot } from "@/components/core/dot/dot";
import { TaskNotePreview } from "./task-note-preview";

import { formatDatetimeTo12hTime } from "@/utils/format-datetime-to-12h-time";
import { formatSeconds } from "@/utils/duration";
import { getColorByName } from "@/features/colors/utils/get-color-by-name";
import { getCompletedTaskDelta } from "../utils/get-completed-task-delta";
import { getDurationInSeconds } from "../utils/get-duration-in-seconds";

import { PerformanceDelta } from "./performance-delta";

type Props = {
  linkProps: LinkProps;
  onAskToDelete: (taskId: number) => void;
  task: CompletedTaskAPI;
};

export const CompletedTask = ({ linkProps, onAskToDelete, task }: Props) => {
  const color = getColorByName(task.activity.category.color);
  const durationSeconds = getDurationInSeconds(task.start_time, task.end_time);
  const { minutes, tier } = getCompletedTaskDelta(task);

  return (
    <Card className="flex justify-between gap-1 shadow-xs">
      <Link {...linkProps} className="min-w-0 grow">
        <div className="flex items-center gap-1.5">
          <Dot sizeStyles="size-2" colorStyles={color.fillClass} />
          <p className="text-sm font-semibold">{task.activity.name}</p>
          <p className="text-foreground-muted text-xs tabular-nums">
            {formatSeconds(durationSeconds)}
          </p>
        </div>

        <div className="text-foreground-muted flex gap-2.5 text-xs whitespace-nowrap">
          <p className="tabular-nums">
            {formatDatetimeTo12hTime(task.start_time)}
          </p>
          <p>{` — `}</p>
          <p className="tabular-nums">
            {formatDatetimeTo12hTime(task.end_time)}
          </p>
          <TaskNotePreview note={task.note} />
        </div>
      </Link>

      <div className="flex items-center gap-2">
        <PerformanceDelta minutes={minutes} tier={tier} className="text-xs" />
        <DeleteTaskButton onClick={() => onAskToDelete(task.id)} />
      </div>
    </Card>
  );
};
