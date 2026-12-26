import { HttpResponse, http } from "msw";

import {
  ADDED_TASK,
  ANSWER,
  type ChangeId,
  REQUEST_WITHOUT_TASK_ID,
} from "@/test/utils/serve-timer-changes";
import { INSERT_MODE, TASK_STATUS } from "@/features/tasks/types/task";
import {
  asInProgress,
  inProgressTasks,
  scheduledTasks,
} from "@/test/store/tasks";
import { activities } from "@/test/store/activities";
import { apiRoutes } from "@/test/handlers/api-routes";
import { renderTimerListChanges } from "@/test/utils/render-timer-list-changes";
import { routines } from "@/test/store/routines";
import { server } from "@/test/server";
import { transitionInProgressTaskToCompleted } from "@/features/tasks/utils/transition-in-progress-task-to-completed";
import { waitFor } from "@testing-library/react";

const { SAVED } = ANSWER;

const [first, second, third, fourth, fifth, sixth] = scheduledTasks.map(
  ({ id }) => id,
);

const insertMode = INSERT_MODE.APPEND;
const timestamp = "2025-05-03T09:00:00.000Z";

const completedRunningTask = transitionInProgressTaskToCompleted({
  task: inProgressTasks[0],
  endTime: timestamp,
});

type View = Awaited<ReturnType<typeof renderTimerListChanges>>;

interface OtherChange {
  name: string;
  id: ChangeId;
  make: (list: View["list"]) => void;
  shown: number[];
}

const OTHER_CHANGES: OtherChange[] = [
  {
    name: "dragging a task",
    id: fifth,
    make: ({ current }) =>
      current.moveTask({ taskId: fifth, prevTaskId: null, nextTaskId: second }),
    shown: [fifth, second, third, fourth, sixth],
  },
  {
    name: "dragging a routine group",
    id: fourth,
    make: ({ current }) =>
      current.moveGroup({
        task_ids: [fourth, fifth],
        previous_task_id: null,
        next_task_id: second,
      }),
    shown: [fourth, fifth, second, third, sixth],
  },
  {
    name: "starting a task",
    id: second,
    make: ({ current }) => current.startTask(asInProgress(scheduledTasks[1])),
    shown: [third, fourth, fifth, sixth],
  },
  {
    name: "activating a task while another one is running",
    id: second,
    make: ({ current }) => current.activateTask({ taskId: second, timestamp }),
    shown: [third, fourth, fifth, sixth],
  },
  {
    name: "completing the running task",
    id: completedRunningTask.id,
    make: ({ current }) => current.completeTask(completedRunningTask),
    shown: [second, third, fourth, fifth, sixth],
  },
  {
    name: "editing a task",
    id: second,
    make: ({ current }) =>
      current.editTask({ taskId: second, task: { note: "Edited" } }),
    shown: [second, third, fourth, fifth, sixth],
  },
  {
    name: "deleting every scheduled task",
    id: REQUEST_WITHOUT_TASK_ID.DELETE_ALL,
    make: ({ current }) => current.deleteAll(),
    shown: [],
  },
];

describe("a delete that overlaps another change", () => {
  describe.each(OTHER_CHANGES)("$name", ({ id, make, shown }) => {
    it.each([
      { finishesFirst: "delete", answerOrder: [first, id] },
      { finishesFirst: "other change", answerOrder: [id, first] },
    ])(
      "shows both until the end and downloads the list once when the $finishesFirst finishes first",
      async ({ answerOrder: [firstAnswered, lastAnswered] }) => {
        const view = await renderTimerListChanges();

        view.list.current.deleteTask(first);
        make(view.list);
        await view.waitUntilShown(shown);
        await view.answer(firstAnswered, SAVED);
        expect(view.downloadsSinceFirstChange()).toBe(0);
        await view.answer(lastAnswered, SAVED);

        expect(view.listsShownSince(shown)).toEqual([shown]);
        expect(view.downloadsSinceFirstChange()).toBe(1);
      },
    );
  });

  it.each([
    {
      name: "a task",
      id: REQUEST_WITHOUT_TASK_ID.ADD,
      add: ({ current }: View["list"]) =>
        current.addTask({ activity: activities[0], insertMode }),
    },
    {
      name: "a routine",
      id: REQUEST_WITHOUT_TASK_ID.APPLY_ROUTINE,
      add: ({ current }: View["list"]) =>
        current.addRoutine({ routineId: routines[0].id, insertMode }),
    },
  ])("adding $name shows it once the delete finishes", async ({ id, add }) => {
    const view = await renderTimerListChanges();
    const afterDelete = [second, third, fourth, fifth, sixth];

    view.list.current.deleteTask(first);
    add(view.list);
    await view.waitUntilShown(afterDelete);
    await view.answer(id, SAVED);
    expect(view.downloadsSinceFirstChange()).toBe(0);
    await view.answer(first, SAVED);

    expect(view.listsShownSince(afterDelete)).toEqual([
      afterDelete,
      [...afterDelete, ADDED_TASK.id],
    ]);
    expect(view.downloadsSinceFirstChange()).toBe(1);
  });

  it("starting a new task shows it without waiting for the delete", async () => {
    const view = await renderTimerListChanges();
    const newTask = { ...inProgressTasks[0], id: 9002 };
    server.use(http.get(apiRoutes.tasks, () => HttpResponse.json([newTask])));

    view.list.current.deleteTask(first);
    view.list.current.createAndStart({
      activity_id: activities[0].id,
      start_time: timestamp,
      status: TASK_STATUS.IN_PROGRESS,
    });
    await view.answer(REQUEST_WITHOUT_TASK_ID.CREATE_AND_START, SAVED);

    expect(view.queryClient.isMutating()).toBe(1);
    await waitFor(() => expect(view.list.current.runningId).toBe(newTask.id));
    expect(view.list.current.shownIds).not.toContain(first);
  });
});
