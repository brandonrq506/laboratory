import { ANSWER } from "@/test/utils/serve-timer-changes";
import { TASK_STATUS } from "@/features/tasks/types/task";
import { renderTimerListChanges } from "@/test/utils/render-timer-list-changes";
import { scheduledTasks } from "@/test/store/tasks";
import { taskByIdQueryOptions } from "@/features/tasks/api/queries";

const { SAVED, FAILED } = ANSWER;

const [first, second, third, fourth, fifth, sixth] = scheduledTasks.map(
  ({ id }) => id,
);

describe("a change that fails while another one is pending", () => {
  it("puts a dragged task back without bringing back a task deleted later", async () => {
    const view = await renderTimerListChanges();
    const bothChanges = [fifth, second, third, fourth, sixth];
    const onlyDelete = [second, third, fourth, fifth, sixth];

    view.list.current.moveTasks({
      task_ids: [fifth],
      previous_task_id: null,
      next_task_id: first,
    });
    view.list.current.deleteTask(first);
    await view.waitUntilShown(bothChanges);
    await view.answer(fifth, FAILED);
    await view.answer(first, SAVED);

    expect(view.listsShownSince(bothChanges)).toEqual([
      bothChanges,
      onlyDelete,
    ]);
  });

  it("brings back a deleted task without moving back a task dragged later", async () => {
    const view = await renderTimerListChanges();
    const bothChanges = [fifth, second, third, fourth, sixth];
    const onlyDrag = [fifth, first, second, third, fourth, sixth];

    view.list.current.deleteTask(first);
    view.list.current.moveTasks({
      task_ids: [fifth],
      previous_task_id: null,
      next_task_id: second,
    });
    await view.waitUntilShown(bothChanges);
    await view.answer(first, FAILED);
    await view.answer(fifth, SAVED);

    expect(view.listsShownSince(bothChanges)).toEqual([bothChanges, onlyDrag]);
  });

  it("forgets that a task was started when starting it fails", async () => {
    const view = await renderTimerListChanges();
    const { queryKey } = taskByIdQueryOptions(second);

    view.list.current.activateTask({
      taskId: second,
      timestamp: "2025-05-03T09:00:00.000Z",
    });
    await view.waitUntilShown([first, third, fourth, fifth, sixth]);
    expect(view.queryClient.getQueryData(queryKey)).toMatchObject({
      id: second,
      status: TASK_STATUS.IN_PROGRESS,
    });
    await view.answer(second, FAILED);

    expect(view.queryClient.getQueryData(queryKey)).toBeUndefined();
  });
});
