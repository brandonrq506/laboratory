import { useActivateTask } from "../api/tanstack/use-activate-task";
import { useQuery } from "@tanstack/react-query";
import { useStartTask } from "../api/tanstack/use-start-task";

import { ForwardIcon, PlayIcon } from "@heroicons/react/24/outline";
import { type ScheduledTaskAPI, TASK_STATUS } from "../types/task";
import { IconButton } from "@/components/core/button/icon-button";
import { inProgressTasksQueryOptions } from "../api/queries";

import { floorMilliseconds } from "@/utils/floor-milliseconds";

interface Props {
  task: ScheduledTaskAPI;
}

export const ScheduledTaskActionBtn = ({ task }: Props) => {
  const { data } = useQuery(inProgressTasksQueryOptions());
  const { mutate: startTask } = useStartTask();
  const { mutate: activateTask } = useActivateTask();

  const hasInProgress = Boolean(data?.length);

  const handleStartTask = () =>
    startTask({
      ...task,
      status: TASK_STATUS.IN_PROGRESS,
      start_time: floorMilliseconds(new Date()).toISOString(),
      position: null,
    });

  const handleActivate = () =>
    activateTask({
      taskId: task.id,
      timestamp: floorMilliseconds(new Date()).toISOString(),
    });

  if (hasInProgress) {
    return (
      <IconButton onClick={handleActivate} aria-label="Activate task">
        <ForwardIcon className="size-5" />
      </IconButton>
    );
  }

  return (
    <IconButton onClick={handleStartTask} aria-label="Start task">
      <PlayIcon className="size-5" />
    </IconButton>
  );
};
