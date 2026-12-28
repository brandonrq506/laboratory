/**
 * Opens a page of tasks for specs that change their expected time. Study is running, then Work,
 * Write and Shower wait for it. Only Shower takes the same time every time.
 */
import { HttpResponse, http } from "msw";
import { addSeconds, parseISO } from "date-fns";
import { screen, within } from "@testing-library/react";
import { secondsInHour, secondsInMinute } from "date-fns/constants";

import { inProgressTasks, scheduledTasks } from "@/test/store/tasks";
import type { TaskAPI } from "@/features/tasks/types/task";
import { apiRoutes } from "@/test/handlers/api-routes";
import { changingActivity } from "@/test/store/changing-activity";
import { createDeferred } from "./create-deferred";
import { formatDatetimeTo12hTime } from "@/utils/format-datetime-to-12h-time";
import { renderAppAt } from "./render-app-at";
import { server } from "@/test/server";

export const STUDY_START = "2030-01-15T14:00:00Z";

const HALF_HOUR = changingActivity.exp_seconds;

const work = changingActivity;
export const study = { ...work, id: 91, name: "Study" };
export const write = {
  ...work,
  id: 92,
  name: "Write",
  exp_seconds: secondsInHour,
  exp_seconds_options: [HALF_HOUR, secondsInHour, secondsInHour + HALF_HOUR],
};
export const shower = {
  ...work,
  id: 93,
  name: "Shower",
  exp_seconds_options: [],
};

const activities = [work, study, write, shower];

const makeTasks = (): TaskAPI[] => [
  {
    ...inProgressTasks[0],
    activity: study,
    expected_seconds: study.exp_seconds,
    routine_application: null,
    start_time: STUDY_START,
  },
  ...[work, write, shower].map((activity, index) => ({
    ...scheduledTasks[index],
    activity,
    expected_seconds: activity.exp_seconds,
    routine_application: null,
    scheduled_at: STUDY_START,
  })),
];

const saveEdit = (
  task: TaskAPI,
  { activity_id, ...edit }: Partial<TaskAPI> & { activity_id?: number },
) => {
  const newActivity = activities.find(
    ({ id }) => id === activity_id && id !== task.activity.id,
  );

  return {
    ...task,
    ...(newActivity && {
      activity: newActivity,
      expected_seconds: newActivity.exp_seconds,
    }),
    ...edit,
  } as TaskAPI;
};

export const getRow = (name: string) =>
  screen.getByRole("link", { name: new RegExp(`^${name}`) });

export const queryExpectedTimeOptions = () =>
  screen.queryByRole("group", { name: "Expected Time" });

export const queryPickedTime = () =>
  screen.queryByRole("button", { current: true });

export const holdSaveThenFail = () => {
  const response = createDeferred<void>();
  server.use(
    http.patch(apiRoutes.task, async () => {
      await response.promise;
      return HttpResponse.json({}, { status: 500 });
    }),
  );

  return { failSave: response.resolve };
};

export const openTasksPage = async (
  url: string,
  changeTasks: (tasks: TaskAPI[]) => TaskAPI[] = (tasks) => tasks,
) => {
  const tasks = changeTasks(makeTasks());
  const edits: unknown[] = [];
  const findIndex = (taskId: unknown) =>
    tasks.findIndex(({ id }) => id === Number(taskId));
  server.use(
    http.get(apiRoutes.activities, () => HttpResponse.json(activities)),
    http.get(apiRoutes.tasks, ({ request }) => {
      const status = new URL(request.url).searchParams.get(
        "filter[status][eq]",
      );
      return HttpResponse.json(tasks.filter((task) => task.status === status));
    }),
    http.get(apiRoutes.task, ({ params }) =>
      HttpResponse.json(tasks[findIndex(params.taskId)]),
    ),
    http.patch(apiRoutes.task, async ({ params, request }) => {
      const edit = (await request.json()) as Partial<TaskAPI>;
      const index = findIndex(params.taskId);
      tasks[index] = saveEdit(tasks[index], edit);
      edits.push(edit);
      return HttpResponse.json(tasks[index]);
    }),
  );
  const { router, user } = renderAppAt(url);
  await screen.findByRole("link", { name: /^Work/ });

  const openForm = async (name: string) => {
    await user.click(getRow(name));
    await screen.findByRole("dialog");
  };

  const pick = (minutes: number) =>
    user.click(screen.getByRole("button", { name: `${minutes} minutes` }));

  const switchActivity = async (activityName: string) => {
    const picker = within(screen.getByRole("dialog")).getByRole("combobox");
    await user.clear(picker);
    await user.type(picker, activityName);
    await user.click(await screen.findByRole("option", { name: activityName }));
  };

  const update = () =>
    user.click(screen.getByRole("button", { name: "Update Task" }));

  return { edits, openForm, pick, router, switchActivity, tasks, update, user };
};

export const minutesAfterStudyStart = (minutes: number) =>
  formatDatetimeTo12hTime(
    addSeconds(parseISO(STUDY_START), minutes * secondsInMinute),
  );
