import {
  ADDED_TASK,
  ANSWER,
  REQUEST_WITHOUT_TASK_ID,
} from "@/test/utils/serve-timer-changes";
import { INSERT_MODE } from "@/features/tasks/types/task";
import { activities } from "@/test/store/activities";
import { renderTimerListChanges } from "@/test/utils/render-timer-list-changes";
import { scheduledTasks } from "@/test/store/tasks";

const { SAVED } = ANSWER;

const insertMode = INSERT_MODE.APPEND;

describe("several tasks added in a row", () => {
  it("shows each added task without waiting for the next one", async () => {
    const view = await renderTimerListChanges();
    const add = () =>
      view.list.current.addTask({ activity: activities[0], insertMode });

    add();
    add();
    await view.answer(REQUEST_WITHOUT_TASK_ID.ADD, SAVED);

    expect(view.queryClient.isMutating()).toBe(1);
    await view.waitUntilShown([
      ...scheduledTasks.map(({ id }) => id),
      ADDED_TASK.id,
    ]);
  });
});
