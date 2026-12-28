import {
  inProgressTasksQueryOptions,
  timerScheduledTasksQueryOptions,
} from "@/features/tasks/api/queries";
import {
  keepScreenOn,
  letScreenTurnOff,
} from "@/features/timer/utils/screen-wake-lock";
import { FocusScreen } from "@/features/timer/components";
import { createFileRoute } from "@tanstack/react-router";
import { getPageTitle } from "@/utils";

export const Route = createFileRoute("/__protected/focus")({
  staticData: { fullScreen: true },
  loader: ({ context: { queryClient } }) => {
    void queryClient.query(inProgressTasksQueryOptions()).catch(() => {});
    void queryClient.query(timerScheduledTasksQueryOptions()).catch(() => {});
  },
  onEnter: keepScreenOn,
  onLeave: letScreenTurnOff,
  head: () => ({ meta: [{ title: getPageTitle("Focus Screen") }] }),
  component: FocusScreen,
});
