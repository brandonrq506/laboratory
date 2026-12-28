import { Navigate } from "@tanstack/react-router";
import { useNavigateBack } from "@/hooks/use-navigate-back";
import { useSuspenseQuery } from "@tanstack/react-query";

import { CLOSE } from "@/constants/actions";
import { IconButton } from "@/components/core/button/icon-button";
import { StartNextAndFinishButtons } from "./start-next-and-finish-buttons";
import { TaskTimeLeft } from "./task-time-left";
import { VolumeReminder } from "./volume-reminder";
import { XMarkIcon } from "@heroicons/react/24/outline";

import { beepTwice, prepareSound } from "../utils/beep";
import { getTimeUntilStillRunningCheck } from "../utils/get-time-until-still-running-check";
import { inProgressTasksQueryOptions } from "@/features/tasks/api/queries";

export const FocusScreen = () => {
  const { data } = useSuspenseQuery({
    ...inProgressTasksQueryOptions(),
    refetchOnMount: "always",
    refetchInterval: ({ state }) =>
      getTimeUntilStillRunningCheck(state.data?.at(0)),
    refetchIntervalInBackground: true,
  });
  const navigateBack = useNavigateBack({ fallback: "/timer" });

  const task = data.at(0);

  if (!task) return <Navigate to="/timer" replace />;

  return (
    <main
      onClick={prepareSound}
      className="dark text-foreground pt-safe-4 pb-safe-6 flex h-dvh flex-col gap-4 bg-black px-6 text-center">
      <div className="flex shrink-0 items-center justify-between">
        <VolumeReminder />
        <IconButton
          aria-label={CLOSE}
          className="ml-auto grid size-11 place-items-center"
          shape="circle"
          variant="subtleOutline"
          onClick={navigateBack}>
          <XMarkIcon aria-hidden className="size-6" />
        </IconButton>
      </div>

      <div className="flex min-h-0 grow flex-col items-center justify-center gap-4">
        <h1 className="line-clamp-2 text-2xl font-semibold wrap-anywhere">
          {task.activity.name}
        </h1>
        <TaskTimeLeft task={task} onTimeUp={beepTwice} />
      </div>

      <StartNextAndFinishButtons task={task} />
    </main>
  );
};
