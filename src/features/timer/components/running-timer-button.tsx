import { useCompleteTask } from "@/features/tasks/api/tanstack/use-complete-task";
import { useOnlineStatus } from "@/hooks/use-online-status";

import { ArrowPathIcon, StopIcon } from "@heroicons/react/24/solid";
import { IconButton } from "@/components/core/button/icon-button";
import type { InProgressTaskAPI } from "@/features/tasks/types/task";
import { OfflineIcon } from "@/components/core/network/offline-icon";
import { toTaskCompletedNow } from "../utils/to-task-completed-now";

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
      onClick={() => mutate(toTaskCompletedNow(task))}
      className="relative overflow-visible before:absolute before:-inset-2 before:content-['']">
      <span className="sr-only">{isError ? "Retry" : "Stop"} button</span>
      {!isError && <StopIcon aria-hidden className="size-5" />}
      {isError && <ArrowPathIcon aria-hidden className="size-5" />}
    </IconButton>
  );
};
