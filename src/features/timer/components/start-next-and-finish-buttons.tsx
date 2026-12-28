import { useIsMutating, useQuery } from "@tanstack/react-query";
import { useOnlineStatus } from "@/hooks/use-online-status";

import {
  taskKeys,
  timerScheduledTasksQueryOptions,
} from "@/features/tasks/api/queries";
import { FinishButton } from "./finish-button";
import type { InProgressTaskAPI } from "@/features/tasks/types/task";
import { StartNextButton } from "./start-next-button";
import { getTimeUntilStillRunningCheck } from "../utils/get-time-until-still-running-check";

interface Props {
  task: InProgressTaskAPI;
}

export const StartNextAndFinishButtons = ({ task }: Props) => {
  const isOnline = useOnlineStatus();
  const isSaving = useIsMutating({ mutationKey: taskKeys.all }) > 0;
  const { data: scheduledTasks } = useQuery({
    ...timerScheduledTasksQueryOptions(),
    refetchOnMount: "always",
    refetchInterval: () => getTimeUntilStillRunningCheck(task),
    refetchIntervalInBackground: true,
  });

  const nextTask = scheduledTasks?.at(0);
  const isDisabled = !isOnline || isSaving;

  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-3 sm:flex-row">
      {nextTask && (
        <StartNextButton nextTask={nextTask} isDisabled={isDisabled} />
      )}
      <FinishButton key={task.id} task={task} isDisabled={isDisabled} />
    </div>
  );
};
