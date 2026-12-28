import { Outlet, createFileRoute } from "@tanstack/react-router";
import {
  inProgressTasksQueryOptions,
  timerScheduledTasksQueryOptions,
  todayCompletedTasksQueryOptions,
} from "@/features/tasks/api/queries";
import { ScheduledTaskList } from "./-components/scheduled-task-list";
import { TimerPanel } from "@/features/timer/components/timer-panel";
import { TodayCompletedTaskList } from "./-components/today-completed-task-list";
import { getPageTitle } from "@/utils/get-page-title";

export const Route = createFileRoute("/__protected/timer")({
  loader: ({ context: { queryClient } }) => {
    void queryClient.query(inProgressTasksQueryOptions()).catch(() => {});
    void queryClient.query(timerScheduledTasksQueryOptions()).catch(() => {});
    void queryClient.query(todayCompletedTasksQueryOptions()).catch(() => {});
  },
  component: RouteComponent,
  head: () => ({ meta: [{ title: getPageTitle("Timer") }] }),
});

function RouteComponent() {
  return (
    <div>
      <TimerPanel />
      <br />
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <ScheduledTaskList />
        <TodayCompletedTaskList />
      </div>
      <Outlet />
    </div>
  );
}
