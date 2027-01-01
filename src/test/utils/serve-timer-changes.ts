/**
 * A task server that saves each change only when the spec answers it, so specs
 * decide the order in which overlapping changes finish.
 */
import { HttpResponse, http } from "msw";
import {
  type InProgressTaskAPI,
  type ScheduledTaskAPI,
  TASK_STATUS,
} from "@/features/tasks/types/task";
import { inProgressTasks, scheduledTasks } from "@/test/store/tasks";
import { waitFor } from "@testing-library/react";

import { apiRoutes } from "@/test/handlers/api-routes";
import { createDeferred } from "./create-deferred";
import { moveTasksAfter } from "@/features/tasks/utils/move-tasks-after";
import { server } from "@/test/server";

import type { ObjectValues } from "@/types/core/object-values";

export const ANSWER = { SAVED: 200, FAILED: 500 } as const;

export type Answer = ObjectValues<typeof ANSWER>;

export const ADDED_TASK: ScheduledTaskAPI = { ...scheduledTasks[0], id: 9001 };

export const STARTED_TASK: InProgressTaskAPI = {
  ...inProgressTasks[0],
  id: 9002,
};

export const REQUEST_WITHOUT_TASK_ID = {
  ADD: "add",
  APPLY_ROUTINE: "apply routine",
  CREATE_AND_START: "create and start",
} as const;

export type ChangeId = number | ObjectValues<typeof REQUEST_WITHOUT_TASK_ID>;

interface GroupBody {
  task_ids: number[];
  previous_task_id: number | null;
}

type Save = (tasks: ScheduledTaskAPI[]) => ScheduledTaskAPI[];

const without =
  (...taskIds: number[]): Save =>
  (tasks) =>
    tasks.filter(({ id }) => !taskIds.includes(id));

const withAddedTask: Save = (tasks) => [...tasks, ADDED_TASK];

const createChangeQueue = () => {
  const answers = new Map<ChangeId, (answer: Answer) => void>();
  let savedTasks = scheduledTasks;

  return {
    savedTasks: () => savedTasks,

    saveWhenAnswered: async (id: ChangeId, save: Save, savedTask = {}) => {
      const { promise, resolve } = createDeferred<Answer>();
      answers.set(id, resolve);

      const status = await promise;
      if (status === ANSWER.SAVED) savedTasks = save(savedTasks);

      return HttpResponse.json(savedTask, { status });
    },

    answer: async (id: ChangeId, answer: Answer) => {
      await waitFor(() => expect(answers.has(id)).toBe(true));
      answers.get(id)?.(answer);
    },
  };
};

type ChangeQueue = ReturnType<typeof createChangeQueue>;

const singleTaskHandlers = ({ saveWhenAnswered }: ChangeQueue) => [
  http.delete(apiRoutes.task, ({ params }) =>
    saveWhenAnswered(Number(params.taskId), without(Number(params.taskId))),
  ),
  http.post(apiRoutes.taskActivate, ({ params }) =>
    saveWhenAnswered(Number(params.taskId), without(Number(params.taskId))),
  ),
  http.patch<{ taskId: string }, { status?: string }>(
    apiRoutes.task,
    async ({ params, request }) => {
      const { status = TASK_STATUS.SCHEDULED } = await request.json();
      const taskId = Number(params.taskId);

      return saveWhenAnswered(
        taskId,
        status === TASK_STATUS.SCHEDULED ? (tasks) => tasks : without(taskId),
      );
    },
  ),
];

const groupHandlers = ({ saveWhenAnswered }: ChangeQueue) => [
  http.post<never, Pick<GroupBody, "task_ids">>(
    apiRoutes.taskSpanDeletions,
    async ({ request }) => {
      const { task_ids } = await request.json();
      return saveWhenAnswered(task_ids[0], without(...task_ids));
    },
  ),
  http.post<never, GroupBody>(apiRoutes.taskSpanMoves, async ({ request }) => {
    const { task_ids, previous_task_id } = await request.json();
    return saveWhenAnswered(task_ids[0], (tasks) =>
      moveTasksAfter(tasks, task_ids, previous_task_id),
    );
  }),
];

const addHandlers = ({ saveWhenAnswered }: ChangeQueue) => [
  http.post(apiRoutes.taskCreateAndStart, () =>
    saveWhenAnswered(
      REQUEST_WITHOUT_TASK_ID.CREATE_AND_START,
      (tasks) => tasks,
      STARTED_TASK,
    ),
  ),
  http.post(apiRoutes.tasks, () =>
    saveWhenAnswered(REQUEST_WITHOUT_TASK_ID.ADD, withAddedTask),
  ),
  http.post(apiRoutes.routineApply, () =>
    saveWhenAnswered(REQUEST_WITHOUT_TASK_ID.APPLY_ROUTINE, withAddedTask),
  ),
];

export const serveTimerChanges = () => {
  const queue = createChangeQueue();
  let listDownloads = 0;

  server.use(
    http.get(apiRoutes.tasks, ({ request }) => {
      const status = new URL(request.url).searchParams.get(
        "filter[status][eq]",
      );
      const isScheduledList = status === TASK_STATUS.SCHEDULED;
      if (!isScheduledList) return undefined;

      listDownloads += 1;
      return HttpResponse.json(queue.savedTasks());
    }),
    ...groupHandlers(queue),
    ...singleTaskHandlers(queue),
    ...addHandlers(queue),
  );

  return { answer: queue.answer, listDownloads: () => listDownloads };
};
