import { ArrowsPointingOutIcon } from "@heroicons/react/24/outline";
import { Dot } from "@/components/core/dot/dot";
import { DurationLabel } from "@/components/core/time/duration-label";
import type { InProgressTaskAPI } from "@/features/tasks/types/task";
import { Link } from "@tanstack/react-router";
import { RunningTimerButton } from "./running-timer-button";
import { TimerTime } from "./timer-time";
import { TimerTimeTab } from "./timer-time-tab";

import { getColorByName } from "@/features/colors/utils/get-color-by-name";
import { prepareSound } from "../utils/beep";

type Props = {
  task: InProgressTaskAPI;
};

export const RunningTimer = ({ task }: Props) => {
  const color = getColorByName(task.activity.category.color);

  return (
    <div className="flex items-center gap-2">
      <Link
        to="/focus"
        aria-label="Open Focus Screen"
        onClick={prepareSound}
        className="text-foreground-faint hover:text-foreground-muted focus-visible:ring-primary-text relative rounded-lg p-1.5 outline-hidden transition before:absolute before:-inset-2 before:content-[''] focus-visible:ring-2">
        <ArrowsPointingOutIcon aria-hidden className="size-5" />
      </Link>
      <Link
        to="/timer/$taskId/edit"
        params={{ taskId: task.id }}
        className="min-w-0 grow">
        <div className="flex items-center gap-1.5">
          <Dot
            className="shrink-0"
            sizeStyles="size-2"
            colorStyles={color.fillClass}
          />
          <p className="truncate text-sm font-semibold">{task.activity.name}</p>
        </div>
        <div className="text-foreground-muted text-xs">
          <DurationLabel seconds={task.expected_seconds} />
        </div>
      </Link>
      <TimerTimeTab>
        <TimerTime
          start_time={task.start_time}
          exp_seconds={task.expected_seconds}
        />
      </TimerTimeTab>

      <RunningTimerButton task={task} />
    </div>
  );
};
