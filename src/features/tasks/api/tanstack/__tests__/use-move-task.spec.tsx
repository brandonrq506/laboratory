import { HttpResponse, http } from "msw";
import { renderHook, waitFor } from "@/test/test-utils";

import {
  SCHEDULED_LIST_CASES,
  expectBystanderNotWritten,
  seedBystander,
} from "@/test/utils/scheduled-list-isolation";
import {
  createQueryWrapper,
  createTestQueryClient,
} from "@/test/utils/query-client";
import { apiRoutes } from "@/test/handlers/api-routes";
import { scheduledTasks } from "@/test/store/tasks";
import { server } from "@/test/server";
import { useMoveTask } from "../use-move-task";

import type { ScheduledTaskAPI } from "@/features/tasks/types/task";

describe.each(SCHEDULED_LIST_CASES)(
  "useMoveTask on the $label list",
  ({ listQueryOptions, bystanderQueryOptions }) => {
    const listKey = listQueryOptions.queryKey;

    const initialOrder: ScheduledTaskAPI[] = [
      scheduledTasks[0],
      scheduledTasks[1],
      scheduledTasks[2],
    ];
    const optimisticOrder: ScheduledTaskAPI[] = [
      scheduledTasks[1],
      scheduledTasks[0],
      scheduledTasks[2],
    ];

    const payload = {
      taskId: scheduledTasks[1].id,
      prevTaskId: null,
      nextTaskId: scheduledTasks[0].id,
    };

    const seedClient = () => {
      const queryClient = createTestQueryClient();
      queryClient.setQueryData(listKey, initialOrder);
      seedBystander(queryClient, bystanderQueryOptions);
      return queryClient;
    };

    it("writes the new order to its key only and refreshes every task list on settle", async () => {
      const queryClient = seedClient();

      const { result } = renderHook(() => useMoveTask(listQueryOptions), {
        wrapper: createQueryWrapper(queryClient),
      });

      result.current.mutate(payload);

      await waitFor(() => {
        expect(queryClient.getQueryData(listKey)).toEqual(optimisticOrder);
      });

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      expect(queryClient.getQueryState(listKey)?.isInvalidated).toBe(true);
      expect(
        queryClient.getQueryState(bystanderQueryOptions.queryKey)
          ?.isInvalidated,
      ).toBe(true);
      expectBystanderNotWritten(queryClient, bystanderQueryOptions);
    });

    it("rolls back its key to the snapshot on 422", async () => {
      server.use(
        http.patch(apiRoutes.taskMove, () =>
          HttpResponse.json({ errors: [] }, { status: 422 }),
        ),
      );

      const queryClient = seedClient();

      const { result } = renderHook(() => useMoveTask(listQueryOptions), {
        wrapper: createQueryWrapper(queryClient),
      });

      await result.current.mutateAsync(payload).catch(() => undefined);

      await waitFor(() => {
        expect(result.current.isError).toBe(true);
      });
      expect(queryClient.getQueryData(listKey)).toEqual(initialOrder);
      expectBystanderNotWritten(queryClient, bystanderQueryOptions);
    });
  },
);
