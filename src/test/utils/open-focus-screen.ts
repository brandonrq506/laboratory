/**
 * Opens the Focus Screen on a one-hour Task, with a server that remembers which Task is running.
 * `failChanges` makes the server refuse to save, and `holdChanges` makes it wait before answering.
 * The Task has just started, unless the spec sets its own clock first.
 */
import { ANSWER, type Answer } from "./serve-timer-changes";
import { HttpResponse, http } from "msw";
import {
  type InProgressTaskAPI,
  type ScheduledTaskAPI,
  TASK_STATUS,
  type TaskAPI,
} from "@/features/tasks/types/task";
import { inProgressTasks, scheduledTasks } from "@/test/store/tasks";
import { parseISO } from "date-fns";
import { screen } from "@testing-library/react";
import { secondsInHour } from "date-fns/constants";

import { apiRoutes } from "@/test/handlers/api-routes";
import { createDeferred } from "./create-deferred";
import { renderAppAt } from "./render-app-at";
import { server } from "@/test/server";

export const RUNNING_TASK_STARTED_AT = "2030-01-15T14:00:00.000Z";

export const focusedTask: InProgressTaskAPI = {
  ...inProgressTasks[0],
  expected_seconds: secondsInHour,
  start_time: RUNNING_TASK_STARTED_AT,
};

export const [nextTask, taskAfterNext] = scheduledTasks;

const setClockToTaskStart = () =>
  vi.useFakeTimers({
    now: parseISO(RUNNING_TASK_STARTED_AT),
    toFake: ["Date"],
  });

const createTaskStore = (initialTasks: TaskAPI[]) => {
  let tasks = initialTasks;

  const find = (taskId: number) => tasks.find(({ id }) => id === taskId);

  const change = (taskId: number, changes: object) => {
    tasks = tasks.map((task) =>
      task.id === taskId ? ({ ...task, ...changes } as TaskAPI) : task,
    );
  };

  const withStatus = (status: string | null) =>
    tasks.filter((task) => task.status === status);

  const activate = (taskId: number, timestamp: string) => {
    withStatus(TASK_STATUS.IN_PROGRESS).forEach(({ id }) =>
      change(id, { status: TASK_STATUS.COMPLETED, end_time: timestamp }),
    );
    change(taskId, { status: TASK_STATUS.IN_PROGRESS, start_time: timestamp });
  };

  return { activate, change, find, withStatus };
};

const createSaveResponseControls = () => {
  let answer: Answer = ANSWER.SAVED;
  let isReady = Promise.resolve();

  return {
    save: async (applyChange: () => void) => {
      await isReady;
      if (answer === ANSWER.SAVED) applyChange();

      return answer;
    },
    failChanges: () => {
      answer = ANSWER.FAILED;
    },
    acceptChanges: () => {
      answer = ANSWER.SAVED;
    },
    holdChanges: () => {
      const { promise, resolve } = createDeferred<void>();
      isReady = promise;

      return resolve;
    },
  };
};

const serveTasks = (initialTasks: TaskAPI[]) => {
  const store = createTaskStore(initialTasks);
  const { save, ...controls } = createSaveResponseControls();
  const savedChanges: object[] = [];
  const onRunningTaskRequest = vi.fn();

  server.use(
    http.get(apiRoutes.tasks, ({ request }) => {
      const status = new URL(request.url).searchParams.get(
        "filter[status][eq]",
      );
      if (status === TASK_STATUS.IN_PROGRESS) onRunningTaskRequest();

      return HttpResponse.json(store.withStatus(status));
    }),
    http.patch<{ taskId: string }, object>(
      apiRoutes.task,
      async ({ params, request }) => {
        const taskId = Number(params.taskId);
        const changes = await request.json();
        const status = await save(() => {
          savedChanges.push(changes);
          store.change(taskId, changes);
        });

        return HttpResponse.json(store.find(taskId), { status });
      },
    ),
    http.post<{ taskId: string }, { timestamp: string }>(
      apiRoutes.taskActivate,
      async ({ params, request }) => {
        const { timestamp } = await request.json();
        const status = await save(() =>
          store.activate(Number(params.taskId), timestamp),
        );

        return HttpResponse.json({}, { status });
      },
    ),
  );

  return {
    ...controls,
    changeOnAnotherDevice: store.change,
    onRunningTaskRequest,
    savedChanges,
    startOnAnotherDevice: store.activate,
    statusOf: (taskId: number) => store.find(taskId)?.status,
  };
};

export const openFocusScreen = async ({
  running = [focusedTask],
  url = "/timer",
  waiting = [nextTask, taskAfterNext],
}: {
  running?: InProgressTaskAPI[];
  url?: string;
  waiting?: ScheduledTaskAPI[];
} = {}) => {
  if (!vi.isFakeTimers()) setClockToTaskStart();

  const tasks = serveTasks([...running, ...waiting]);
  const app = renderAppAt(url);
  await screen.findByRole("heading", { name: "Scheduled Tasks" });

  if (running.length > 0)
    await app.user.click(
      await screen.findByRole("link", { name: "Open Focus Screen" }),
    );

  return { ...app, ...tasks };
};

export const findTimeLeft = () => screen.findByRole("timer");
