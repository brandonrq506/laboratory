import { Outlet, createFileRoute } from "@tanstack/react-router";
import { useForm, useWatch } from "react-hook-form";

import { TimeInput, wallClockTransform } from "@/components/form";
import { Button } from "@/components/core";
import { DateFilter } from "@/components/core/date";
import { FutureScheduledTaskList } from "./-components/future-scheduled-task-list";
import { HeadingLarge } from "@/components/layout";
import { ScheduledTaskListActions } from "@/features/tasks/components/scheduled-task-list-actions";

import { futureTasksQueryOptions } from "@/features/tasks/api/queries";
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
    queryClient.query({
      ...futureTasksQueryOptions(date),
      staleTime: "static",
    }),
  head: () => ({ meta: [{ title: getPageTitle("Scheduled Tasks") }] }),
  component: RouteComponent,
});

function RouteComponent() {
  const { date } = Route.useSearch();
  const scheduledAt = localDateToUtc(date);
  const { control, resetField } = useForm({
    defaultValues: { start_time: "" },
  });
  const startTime = useWatch({ control, name: "start_time" });

  return (
    <div>
      <HeadingLarge title="Tasks" />

      <div className="mb-2 flex w-full items-center justify-between">
        <DateFilter
          label="Date Filter"
          hideLabel
          className="w-full"
          value={date}
        />
        <ScheduledTaskListActions scheduledAt={scheduledAt} />
      </div>
      <div className="mb-3 flex items-end gap-2">
        <TimeInput
          control={control}
          name="start_time"
          label="Starting at"
          transform={wallClockTransform}
        />
        {startTime && (
          <Button type="button" onClick={() => resetField("start_time")}>
            Clear
          </Button>
        )}
      </div>
      {/* Remount per date: optimistic pin, drag and expansion state belong to one date; DateFilter stays mounted (unlike route remountDeps). */}
      <FutureScheduledTaskList key={date} startTime={startTime} />
      <Outlet />
    </div>
  );
}
