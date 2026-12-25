import { HttpResponse, http } from "msw";
import {
  SCHEDULED_LIST_DATE,
  completedTasks,
  scheduledTasks,
} from "@/test/store/tasks";
import {
  createQueryWrapper,
  createTestQueryClient,
} from "@/test/utils/query-client";
import {
  futureTasksQueryOptions,
  historyTasksQueryOptions,
  taskByIdQueryOptions,
  todayCompletedTasksQueryOptions,
} from "../../queries";
import { apiRoutes } from "@/test/handlers/api-routes";
import { renderHook } from "@/test/test-utils";
import { server } from "@/test/server";
import { useDeleteTask } from "../use-delete-task";

import type { QueryClient } from "@tanstack/react-query";

const deleteUntilSettled = async (queryClient: QueryClient, taskId: number) => {
  const { result } = renderHook(() => useDeleteTask(), {
    wrapper: createQueryWrapper(queryClient),
  });

  await result.current.mutateAsync(taskId).catch(() => undefined);
};

describe("useDeleteTask", () => {
  it.each([
    ["succeeds", 204],
    ["is rejected", 500],
  ])(
    "keeps the error of a list that failed to load when the delete %s",
    async (_label, status) => {
      server.use(
        http.get(apiRoutes.tasks, () =>
          HttpResponse.json({ errors: [] }, { status: 500 }),
        ),
        http.delete(apiRoutes.task, () => new HttpResponse(null, { status })),
      );
      const queryClient = createTestQueryClient();
      const failedList = futureTasksQueryOptions(SCHEDULED_LIST_DATE);
      await queryClient.query(failedList).catch(() => undefined);

      await deleteUntilSettled(queryClient, scheduledTasks[0].id);

      expect(queryClient.getQueryState(failedList.queryKey)).toMatchObject({
        status: "error",
        data: undefined,
      });
    },
  );

  it("keeps the details of a task that couldn't be deleted", async () => {
    server.use(
      http.delete(
        apiRoutes.task,
        () => new HttpResponse(null, { status: 500 }),
      ),
    );
    const queryClient = createTestQueryClient();
    const [task] = scheduledTasks;
    const { queryKey } = taskByIdQueryOptions(task.id);
    queryClient.setQueryData(queryKey, task);

    await deleteUntilSettled(queryClient, task.id);

    expect(queryClient.getQueryData(queryKey)).toEqual(task);
  });

  it.each([
    {
      outcome: "removes",
      status: 204,
      expected: completedTasks.toSpliced(1, 1),
    },
    { outcome: "brings back", status: 500, expected: completedTasks },
  ])(
    "$outcome a completed task in today's list and in history when the server answers $status",
    async ({ status, expected }) => {
      server.use(
        http.delete(apiRoutes.task, () => new HttpResponse(null, { status })),
      );
      const queryClient = createTestQueryClient();
      const todayKey = todayCompletedTasksQueryOptions().queryKey;
      const historyKey = historyTasksQueryOptions("2025-05-02").queryKey;
      queryClient.setQueryData(todayKey, completedTasks);
      queryClient.setQueryData(historyKey, completedTasks);

      await deleteUntilSettled(queryClient, completedTasks[1].id);

      expect(queryClient.getQueryData(todayKey)).toEqual(expected);
      expect(queryClient.getQueryData(historyKey)).toEqual(expected);
    },
  );
});
