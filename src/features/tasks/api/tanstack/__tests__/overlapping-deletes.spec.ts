import { ANSWER } from "@/test/utils/serve-timer-changes";
import { renderTimerListChanges } from "@/test/utils/render-timer-list-changes";
import { scheduledTasks } from "@/test/store/tasks";

const { SAVED, FAILED } = ANSWER;

const [first, second, third, fourth, fifth, sixth] = scheduledTasks.map(
  ({ id }) => id,
);

describe("overlapping deletes", () => {
  it("never shows a deleted task again and downloads the list once", async () => {
    const view = await renderTimerListChanges();

    [first, second, third, fourth, fifth].forEach((id) =>
      view.list.current.deleteTask(id),
    );
    await view.waitUntilShown([sixth]);
    await view.answer(first, SAVED);
    await view.answer(second, SAVED);
    await view.answer(third, SAVED);
    await view.answer(fourth, SAVED);
    expect(view.downloadsSinceFirstChange()).toBe(0);
    await view.answer(fifth, SAVED);

    expect(view.listsShownSince([sixth])).toEqual([[sixth]]);
    expect(view.downloadsSinceFirstChange()).toBe(1);
  });

  it("never shows a task of two deleted groups again", async () => {
    const view = await renderTimerListChanges();

    view.list.current.deleteGroup({ task_ids: [first, second] });
    view.list.current.deleteGroup({ task_ids: [third, fourth] });
    await view.waitUntilShown([fifth, sixth]);
    await view.answer(first, SAVED);
    await view.answer(third, SAVED);

    expect(view.listsShownSince([fifth, sixth])).toEqual([[fifth, sixth]]);
    expect(view.downloadsSinceFirstChange()).toBe(1);
  });

  it.each([
    { finishesFirst: "group", answerOrder: [first, third] },
    { finishesFirst: "single task", answerOrder: [third, first] },
  ])(
    "never shows a deleted group and task again when the $finishesFirst finishes first",
    async ({ answerOrder: [firstAnswered, lastAnswered] }) => {
      const view = await renderTimerListChanges();

      view.list.current.deleteGroup({ task_ids: [first, second] });
      view.list.current.deleteTask(third);
      await view.waitUntilShown([fourth, fifth, sixth]);
      await view.answer(firstAnswered, SAVED);
      await view.answer(lastAnswered, SAVED);

      expect(view.listsShownSince([fourth, fifth, sixth])).toEqual([
        [fourth, fifth, sixth],
      ]);
      expect(view.downloadsSinceFirstChange()).toBe(1);
    },
  );

  it("brings back only the task that failed, in its place", async () => {
    const view = await renderTimerListChanges();

    [first, third, fourth].forEach((id) => view.list.current.deleteTask(id));
    await view.waitUntilShown([second, fifth, sixth]);
    await view.answer(third, FAILED);
    await view.waitUntilShown([second, third, fifth, sixth]);
    await view.answer(first, SAVED);
    await view.answer(fourth, SAVED);

    expect(view.listsShownSince([second, fifth, sixth])).toEqual([
      [second, fifth, sixth],
      [second, third, fifth, sixth],
    ]);
    expect(view.downloadsSinceFirstChange()).toBe(1);
  });

  it("brings back only the group that failed, in its place", async () => {
    const view = await renderTimerListChanges();

    view.list.current.deleteGroup({ task_ids: [second, third] });
    view.list.current.deleteTask(fourth);
    await view.waitUntilShown([first, fifth, sixth]);
    await view.answer(second, FAILED);
    await view.waitUntilShown([first, second, third, fifth, sixth]);
    await view.answer(fourth, SAVED);

    expect(view.listsShownSince([first, fifth, sixth])).toEqual([
      [first, fifth, sixth],
      [first, second, third, fifth, sixth],
    ]);
    expect(view.downloadsSinceFirstChange()).toBe(1);
  });

  it("downloads the list once when the last delete is the one that fails", async () => {
    const view = await renderTimerListChanges();

    [first, second].forEach((id) => view.list.current.deleteTask(id));
    await view.waitUntilShown([third, fourth, fifth, sixth]);
    await view.answer(first, SAVED);
    await view.answer(second, FAILED);

    await view.waitUntilShown([second, third, fourth, fifth, sixth]);
    expect(view.downloadsSinceFirstChange()).toBe(1);
  });
});
