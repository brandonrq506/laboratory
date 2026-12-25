/**
 * Mounts the /timer list with both delete hooks over a server that answers each
 * delete only when the spec says so, and records every list the user would see.
 */
import { HttpResponse, http } from "msw";
import { renderHook, waitFor } from "@testing-library/react";
import { useQuery } from "@tanstack/react-query";

import { createQueryWrapper, createTestQueryClient } from "./query-client";
import { apiRoutes } from "@/test/handlers/api-routes";
import { createDeferred } from "./create-deferred";
import { scheduledTasks } from "@/test/store/tasks";
import { server } from "@/test/server";
import { timerScheduledTasksQueryOptions } from "@/features/tasks/api/queries";
import { useDeleteTask } from "@/features/tasks/api/tanstack/use-delete-task";
import { useDeleteTasks } from "@/features/tasks/api/tanstack/use-delete-tasks";

import type { ObjectValues } from "@/types/core";

export const DELETE_ANSWER = { DELETED: 204, FAILED: 500 } as const;

type DeleteAnswer = ObjectValues<typeof DELETE_ANSWER>;

const serveControlledDeletes = () => {
  const answers = new Map<number, (answer: DeleteAnswer) => void>();
  let savedTasks = scheduledTasks;
  let downloads = 0;

  const deleteWhenAnswered = async (taskIds: number[]) => {
    const { promise, resolve } = createDeferred<DeleteAnswer>();
    answers.set(taskIds[0], resolve);

    const status = await promise;
    if (status === DELETE_ANSWER.DELETED)
      savedTasks = savedTasks.filter(({ id }) => !taskIds.includes(id));

    return new HttpResponse(null, { status });
  };

  server.use(
    http.get(apiRoutes.tasks, () => {
      downloads += 1;
      return HttpResponse.json(savedTasks);
    }),
    http.delete(apiRoutes.task, ({ params }) =>
      deleteWhenAnswered([Number(params.taskId)]),
    ),
    http.post<never, { task_ids: number[] }>(
      apiRoutes.taskSpanDeletions,
      async ({ request }) =>
        deleteWhenAnswered((await request.json()).task_ids),
    ),
  );

  return { answers, downloadCount: () => downloads };
};

export const renderTimerListDeletes = async () => {
  const { answers, downloadCount } = serveControlledDeletes();
  const queryClient = createTestQueryClient();
  const shownLists: number[][] = [];

  const { result } = renderHook(
    () => {
      const { data } = useQuery(timerScheduledTasksQueryOptions());
      const { mutate: deleteTask } = useDeleteTask();
      const { mutate: deleteGroup } = useDeleteTasks(
        timerScheduledTasksQueryOptions(),
      );
      const shownIds = data?.map(({ id }) => id) ?? [];
      shownLists.push(shownIds);

      return { shownIds, deleteTask, deleteGroup };
    },
    { wrapper: createQueryWrapper(queryClient) },
  );

  const waitUntilShown = (ids: number[]) =>
    waitFor(() => expect(result.current.shownIds).toEqual(ids));

  await waitUntilShown(scheduledTasks.map(({ id }) => id));
  const initialDownloads = downloadCount();

  return {
    waitUntilShown,
    deleteTask: (taskId: number) => result.current.deleteTask(taskId),
    deleteGroup: (taskIds: number[]) =>
      result.current.deleteGroup({ task_ids: taskIds }),

    answerDeleteStartingWith: async (
      firstTaskId: number,
      answer: DeleteAnswer,
    ) => {
      await waitFor(() => expect(answers.has(firstTaskId)).toBe(true));
      const pendingDeletes = queryClient.isMutating();

      answers.get(firstTaskId)?.(answer);

      await waitFor(() => {
        expect(queryClient.isMutating()).toBe(pendingDeletes - 1);
        expect(queryClient.isFetching()).toBe(0);
      });
    },

    downloadsSinceFirstDelete: () => downloadCount() - initialDownloads,
    taskIdsShownSince: (ids: number[]) => {
      const start = shownLists.findIndex(
        (shown) => shown.join() === ids.join(),
      );

      return new Set(shownLists.slice(start).flat());
    },
  };
};
