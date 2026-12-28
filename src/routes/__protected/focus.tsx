import { closeSound, prepareSound } from "@/features/timer/utils/beep";
import {
  inProgressTasksQueryOptions,
  timerScheduledTasksQueryOptions,
} from "@/features/tasks/api/queries";
import {
  keepScreenOn,
  letScreenTurnOff,
} from "@/features/timer/utils/screen-wake-lock";
import { FocusScreen } from "@/features/timer/components/focus-screen";
import { createFileRoute } from "@tanstack/react-router";
import { getPageTitle } from "@/utils/get-page-title";

export const Route = createFileRoute("/__protected/focus")({
  staticData: { fullScreen: true },
  loader: ({ context: { queryClient } }) => {
    void queryClient.query(inProgressTasksQueryOptions()).catch(() => {});
    void queryClient.query(timerScheduledTasksQueryOptions()).catch(() => {});
  },
  onEnter: () => {
    keepScreenOn();
    prepareSound();
  },
  onLeave: () => {
    letScreenTurnOff();
    closeSound();
  },
  head: () => ({ meta: [{ title: getPageTitle("Focus Screen") }] }),
  component: FocusScreen,
});
