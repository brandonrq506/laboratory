import { Navigate } from "@tanstack/react-router";
import { useNavigateBack } from "@/hooks";
import { useSuspenseQuery } from "@tanstack/react-query";

import { CLOSE } from "@/constants/actions";
import { FocusActions } from "./focus-actions";
import { FocusTimeLeft } from "./focus-time-left";
import { IconButton } from "@/components/core";
import { XMarkIcon } from "@heroicons/react/24/outline";
import { inProgressTasksQueryOptions } from "@/features/tasks/api/queries";

export const FocusScreen = () => {
  const { data } = useSuspenseQuery(inProgressTasksQueryOptions());
  const navigateBack = useNavigateBack({ fallback: "/timer" });

  const task = data.at(0);

  if (!task) return <Navigate to="/timer" replace />;

  return (
    <main className="dark text-foreground pt-safe-4 pb-safe-6 flex h-dvh flex-col gap-4 bg-black px-6 text-center">
      <IconButton
        aria-label={CLOSE}
        className="grid size-11 shrink-0 place-items-center self-end"
        shape="circle"
        variant="subtleOutline"
        onClick={navigateBack}>
        <XMarkIcon aria-hidden className="size-6" />
      </IconButton>

      <div className="flex min-h-0 grow flex-col items-center justify-center gap-4">
        <h1 className="line-clamp-2 text-2xl font-semibold wrap-anywhere">
          {task.activity.name}
        </h1>
        <FocusTimeLeft timeBox={task} />
      </div>

      <FocusActions task={task} />
    </main>
  );
};
