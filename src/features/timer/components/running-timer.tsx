import { Dot } from "@/components/core";
import type { InProgressTaskAPI } from "@/features/tasks/types/in-progress-task";
import { Link } from "@tanstack/react-router";
import { RunningTimerButton } from "./running-timer-button";
import { TimerTime } from "./timer-time";

import { getColorByName } from "@/features/colors/utils/get-color-by-name";

type Props = {
  task: InProgressTaskAPI;
};

export const RunningTimer = ({ task }: Props) => {
  const color = getColorByName(task.activity.category.color);

  return (
    <div className="flex items-center gap-2">
      <Link
        to="/timer/$taskId/edit"
        params={{ taskId: task.id }}
        className="w-full">
        <div className="flex items-center gap-1.5">
          <Dot sizeStyles="size-2" colorStyles={color.fillClass} />
          <p className="line-clamp-1 text-sm font-semibold">
            {task.activity.display_name}
          </p>
        </div>
        <p className="text-xs">
          {new Date(task.start_time).toLocaleTimeString()}
        </p>
      </Link>
      <TimerTime
        start_time={task.start_time}
        exp_seconds={task.activity.exp_seconds}
      />

      <RunningTimerButton task={task} />
    </div>
  );
};
