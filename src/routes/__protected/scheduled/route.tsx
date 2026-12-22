import { Outlet, createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useSuspenseQuery } from "@tanstack/react-query";

import { DateFilter } from "@/components/core/date";
import { FutureScheduledTaskList } from "./-components/future-scheduled-task-list";
import { HeadingLarge } from "@/components/layout";
import { ScheduledTaskListActions } from "@/features/tasks/components/scheduled-task-list-actions";
import { StartTimeControl } from "./-components/start-time-control";

import { dayWindowsQueryOptions } from "@/features/day-windows/api/queries";
import { futureTasksQueryOptions } from "@/features/tasks/api/queries";
import { getDayStart } from "@/features/day-windows/utils/get-day-start";
import { getPageTitle } from "@/utils";
import { localDateToUtc } from "@/utils/date-conversion";
import { redirectScheduledPastDate } from "@/utils/task-date-routing";
import { validateDateSearch } from "@/utils/search";

type ScheduledSearch = {
  date: string;
};

export const Route = createFileRoute("/__protected/scheduled")({
  validateSearch: (search): ScheduledSearch => {
    return validateDateSearch(search.date);
  },
  loaderDeps: ({ search: { date } }) => ({ date }),
  beforeLoad: ({ search: { date } }) => redirectScheduledPastDate(date),
  loader: ({ context: { queryClient }, deps: { date } }) =>
    Promise.all([
      queryClient.query({
        ...futureTasksQueryOptions(date),
        staleTime: "static",
      }),
      queryClient.query({ ...dayWindowsQueryOptions(), staleTime: "static" }),
    ]),
  head: () => ({ meta: [{ title: getPageTitle("Scheduled Tasks") }] }),
  component: RouteComponent,
});

function RouteComponent() {
  const { date } = Route.useSearch();
  const scheduledAt = localDateToUtc(date);
  const [startOverrides, setStartOverrides] = useState<
    Partial<Record<string, string>>
  >({});
  const { data: dayWindows } = useSuspenseQuery(dayWindowsQueryOptions());

  const dayStart = getDayStart(dayWindows, date) ?? "";
  const startTime = startOverrides[date] ?? dayStart;

  const changeStartTime = (newStartTime: string) => {
    if (dayStart && !newStartTime) return;

    setStartOverrides({ ...startOverrides, [date]: newStartTime });
  };

  return (
    <div>
      <HeadingLarge title="Tasks" />

      <div className="mb-3 flex flex-wrap items-center gap-2">
        <DateFilter
          label="Date Filter"
          hideLabel
          className="w-full"
          value={date}
        />
        <StartTimeControl
          dayStart={dayStart}
          startTime={startTime}
          onChange={changeStartTime}
        />
        <div className="ml-auto">
          <ScheduledTaskListActions scheduledAt={scheduledAt} />
        </div>
      </div>
      {/* Remount per date: optimistic pin, drag and expansion state belong to one date; DateFilter stays mounted (unlike route remountDeps). */}
      <FutureScheduledTaskList key={date} startTime={startTime} />
      <Outlet />
    </div>
  );
}
