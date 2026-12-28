import { Button } from "@/components/core/button/button";
import type { ScheduledTaskAPI } from "@/features/tasks/types/task";
import { floorMilliseconds } from "@/utils/floor-milliseconds";
import { useActivateTask } from "@/features/tasks/api/tanstack/use-activate-task";

interface Props {
  nextTask: ScheduledTaskAPI;
  isDisabled: boolean;
}

export const StartNextButton = ({ nextTask, isDisabled }: Props) => {
  const { mutate } = useActivateTask();

  const handleStartNext = () =>
    mutate({
      taskId: nextTask.id,
      timestamp: floorMilliseconds(new Date()).toISOString(),
    });

  return (
    <Button
      size="xl"
      className="w-full justify-center"
      disabled={isDisabled}
      onClick={handleStartNext}>
      <span className="line-clamp-1 break-all">
        {`Start next: ${nextTask.activity.name}`}
      </span>
    </Button>
  );
};
