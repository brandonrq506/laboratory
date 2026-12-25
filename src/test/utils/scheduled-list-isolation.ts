import type { QueryClient } from "@tanstack/react-query";

import {
  futureTasksQueryOptions,
  timerScheduledTasksQueryOptions,
} from "@/features/tasks/api/queries";
import { SCHEDULED_LIST_DATE } from "@/test/store/tasks";

import type { ScheduledListQueryOptions } from "@/features/tasks/types/scheduled-list";

// Fixed past timestamp: any write to the bystander cache replaces it with Date.now().
const BYSTANDER_SEEDED_AT = new Date("2026-01-01T00:00:00.000Z").getTime();

/**
 * Each scheduled list paired with the other one as a bystander, so list
 * mutation specs can prove they write to the cache they were given and no other.
 */
export const SCHEDULED_LIST_CASES = [
  {
    label: "timer",
    listQueryOptions: timerScheduledTasksQueryOptions(),
    bystanderQueryOptions: futureTasksQueryOptions(SCHEDULED_LIST_DATE),
  },
  {
    label: "future",
    listQueryOptions: futureTasksQueryOptions(SCHEDULED_LIST_DATE),
    bystanderQueryOptions: timerScheduledTasksQueryOptions(),
  },
];

export const seedBystander = (
  queryClient: QueryClient,
  { queryKey }: ScheduledListQueryOptions,
) => queryClient.setQueryData(queryKey, [], { updatedAt: BYSTANDER_SEEDED_AT });

/* MSW serves the same tasks for both filters, so comparing data proves nothing;
   cache metadata does. */
export const expectBystanderNotWritten = (
  queryClient: QueryClient,
  { queryKey }: ScheduledListQueryOptions,
) => {
  expect(queryClient.getQueryState(queryKey)?.dataUpdatedAt).toBe(
    BYSTANDER_SEEDED_AT,
  );
};

export const expectBystanderUntouched = (
  queryClient: QueryClient,
  listQueryOptions: ScheduledListQueryOptions,
) => {
  const state = queryClient.getQueryState(listQueryOptions.queryKey);

  expectBystanderNotWritten(queryClient, listQueryOptions);
  expect(state?.isInvalidated).toBe(false);
};
