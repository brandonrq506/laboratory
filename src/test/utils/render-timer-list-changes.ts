/**
 * Mounts the /timer list with every hook that changes it, and records each list
 * the user would see.
 */
import { renderHook, waitFor } from "@testing-library/react";

import {
  type Answer,
  type ChangeId,
  serveTimerChanges,
} from "./serve-timer-changes";
import { createQueryWrapper, createTestQueryClient } from "./query-client";
import {
  inProgressTasksQueryOptions,
  timerScheduledTasksQueryOptions,
} from "@/features/tasks/api/queries";
import { scheduledTasks } from "@/test/store/tasks";
import { useActivateTask } from "@/features/tasks/api/tanstack/use-activate-task";
import { useApplyRoutine } from "@/features/routines/api/tanstack/use-apply-routine";
import { useCompleteTask } from "@/features/tasks/api/tanstack/use-complete-task";
import { useCreateScheduledTask } from "@/features/tasks/api/tanstack/use-create-scheduled-task";
import { useCreateStartTask } from "@/features/tasks/api/tanstack/use-create-start-task";
import { useDeleteScheduledTasks } from "@/features/tasks/api/tanstack/use-delete-scheduled-tasks";
import { useDeleteTask } from "@/features/tasks/api/tanstack/use-delete-task";
import { useDeleteTasks } from "@/features/tasks/api/tanstack/use-delete-tasks";
import { useMoveTask } from "@/features/tasks/api/tanstack/use-move-task";
import { useMoveTasks } from "@/features/tasks/api/tanstack/use-move-tasks";
import { useQuery } from "@tanstack/react-query";
import { useStartTask } from "@/features/tasks/api/tanstack/use-start-task";
import { useUpdateTask } from "@/features/tasks/api/tanstack/use-update-task";

const useTimerListChanges = () => {
  const listQueryOptions = timerScheduledTasksQueryOptions();
  const { data } = useQuery(listQueryOptions);
  const { data: inProgressTasks } = useQuery(inProgressTasksQueryOptions());

  return {
    shownIds: data?.map(({ id }) => id) ?? [],
    runningId: inProgressTasks?.[0]?.id,
    deleteTask: useDeleteTask().mutate,
    deleteGroup: useDeleteTasks(listQueryOptions).mutate,
    deleteAll: useDeleteScheduledTasks().mutate,
    moveTask: useMoveTask(listQueryOptions).mutate,
    moveGroup: useMoveTasks(listQueryOptions).mutate,
    startTask: useStartTask().mutate,
    activateTask: useActivateTask().mutate,
    completeTask: useCompleteTask().mutate,
    editTask: useUpdateTask().mutate,
    addTask: useCreateScheduledTask().mutate,
    createAndStart: useCreateStartTask().mutate,
    addRoutine: useApplyRoutine().mutate,
  };
};

export const renderTimerListChanges = async () => {
  const { answer, listDownloads } = serveTimerChanges();
  const queryClient = createTestQueryClient();
  const shownLists: number[][] = [];

  const { result } = renderHook(
    () => {
      const list = useTimerListChanges();
      const isNewList = shownLists.at(-1)?.join() !== list.shownIds.join();
      if (isNewList) shownLists.push(list.shownIds);

      return list;
    },
    { wrapper: createQueryWrapper(queryClient) },
  );

  const waitUntilShown = (ids: number[]) =>
    waitFor(() => expect(result.current.shownIds).toEqual(ids));

  await waitUntilShown(scheduledTasks.map(({ id }) => id));
  await waitFor(() => expect(result.current.runningId).toBeDefined());
  const initialDownloads = listDownloads();
  const initialLists = shownLists.length;

  return {
    queryClient,
    list: result,
    waitUntilShown,

    answer: async (id: ChangeId, status: Answer) => {
      const pendingChanges = queryClient.isMutating();

      await answer(id, status);

      await waitFor(() => {
        expect(queryClient.isMutating()).toBe(pendingChanges - 1);
        expect(queryClient.isFetching()).toBe(0);
      });
    },

    downloadsSinceFirstChange: () => listDownloads() - initialDownloads,
    listsShownSince: (ids: number[]) => {
      const listsAfterFirstChange = shownLists.slice(initialLists);
      const start = listsAfterFirstChange.findIndex(
        (shown) => shown.join() === ids.join(),
      );

      return listsAfterFirstChange.slice(start);
    },
  };
};
