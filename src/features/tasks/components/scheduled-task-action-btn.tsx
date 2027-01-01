import { IconButton } from "@/components/core/button/icon-button";
import { PlayIcon } from "@heroicons/react/24/outline";
import { floorMilliseconds } from "@/utils/floor-milliseconds";
import { useActivateTask } from "../api/tanstack/use-activate-task";

interface Props {
  taskId: number;
}

export const ScheduledTaskActionBtn = ({ taskId }: Props) => {
  const { mutate: activateTask } = useActivateTask();

  return (
    <IconButton
      aria-label="Start task"
      onClick={() =>
        activateTask({
          taskId,
          timestamp: floorMilliseconds(new Date()).toISOString(),
        })
      }>
      <PlayIcon className="size-5" />
    </IconButton>
  );
};
