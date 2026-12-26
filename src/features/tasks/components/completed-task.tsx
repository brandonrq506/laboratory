import { Link, type LinkProps } from "@tanstack/react-router";
import { Card } from "@/components/layout";
import type { CompletedTaskAPI } from "../types/task";
import { DeleteTask } from "./delete-task";
import { Dot } from "@/components/core";
import { TaskNotePreview } from "./task-note-preview";

import { formatDatetimeTo12hTime, secondsToTime } from "@/utils";
import { getColorByName } from "@/features/colors/utils/get-color-by-name";
import { getCompletedTaskDelta } from "../utils/get-completed-task-delta";
import { getDurationInSeconds } from "../utils/get-duration-in-seconds";

import { PerformanceDelta } from "./performance-delta";
import { PlannedTime } from "./planned-time";

type Props = { task: CompletedTaskAPI; linkProps: LinkProps };

export const CompletedTask = ({ task, linkProps }: Props) => {
  const color = getColorByName(task.activity.category.color);
  const durationSeconds = getDurationInSeconds(task.start_time, task.end_time);
  const delta = getCompletedTaskDelta(task);

  return (
    <Card className="flex justify-between gap-1 shadow-xs">
      <Link {...linkProps} className="min-w-0 grow">
        <div className="flex items-center gap-1.5">
          <Dot sizeStyles="size-2" colorStyles={color.fillClass} />
          <p className="text-sm font-semibold">{task.activity.name}</p>
          <p className="text-foreground-muted text-xs tabular-nums">
            {secondsToTime(durationSeconds)}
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
        {delta ? (
          <PerformanceDelta {...delta} className="text-xs" />
        ) : (
          <PlannedTime seconds={task.expected_seconds} />
        )}
        <DeleteTask taskId={task.id} />
      </div>
    </Card>
  );
};
