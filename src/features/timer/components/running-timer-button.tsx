import { useCompleteTask } from "@/features/tasks/api/tanstack/use-complete-task";
import { useOnlineStatus } from "@/hooks";

import { ArrowPathIcon, StopIcon } from "@heroicons/react/24/solid";
import { IconButton, OfflineIcon } from "@/components/core";
import type { InProgressTaskAPI } from "@/features/tasks/types/task";

interface Props {
  task: InProgressTaskAPI;
}

export const RunningTimerButton = ({ task }: Props) => {
  const { mutate, isError } = useCompleteTask();
  const isOnline = useOnlineStatus();

  if (!isOnline) {
    return (
      <IconButton shape="circle" variant="primary" disabled>
        <span className="sr-only">No Network button</span>
        <OfflineIcon />
      </IconButton>
    );
  }

  return (
    <IconButton
      shape="circle"
      variant="primary"
      onClick={() =>
        mutate({
          taskId: task.id,
          timestamp: new Date().toISOString(),
        })
      }
      className="relative overflow-visible before:absolute before:-inset-2 before:content-['']">
      <span className="sr-only">{isError ? "Retry" : "Stop"} button</span>
      {!isError && <StopIcon aria-hidden className="size-5" />}
      {isError && <ArrowPathIcon aria-hidden className="size-5" />}
    </IconButton>
  );
};
