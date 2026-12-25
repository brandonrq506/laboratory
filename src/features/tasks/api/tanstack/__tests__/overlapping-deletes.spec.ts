import {
  DELETE_ANSWER,
  renderTimerListDeletes,
} from "@/test/utils/render-timer-list-deletes";
import { scheduledTasks } from "@/test/store/tasks";

const { DELETED, FAILED } = DELETE_ANSWER;

const [first, second, third, fourth, fifth, sixth] = scheduledTasks.map(
  ({ id }) => id,
);

describe("overlapping deletes", () => {
  it("never shows a deleted task again and downloads the list once", async () => {
    const view = await renderTimerListDeletes();

    [first, second, third, fourth, fifth].forEach(view.deleteTask);
    await view.waitUntilShown([sixth]);
    await view.answerDeleteStartingWith(first, DELETED);
    await view.answerDeleteStartingWith(second, DELETED);
    await view.answerDeleteStartingWith(third, DELETED);
    await view.answerDeleteStartingWith(fourth, DELETED);
    expect(view.downloadsSinceFirstDelete()).toBe(0);
    await view.answerDeleteStartingWith(fifth, DELETED);

    expect(view.taskIdsShownSince([sixth])).toEqual(new Set([sixth]));
    expect(view.downloadsSinceFirstDelete()).toBe(1);
  });

  it("never shows a task of two deleted groups again", async () => {
    const view = await renderTimerListDeletes();

    view.deleteGroup([first, second]);
    view.deleteGroup([third, fourth]);
    await view.waitUntilShown([fifth, sixth]);
    await view.answerDeleteStartingWith(first, DELETED);
    await view.answerDeleteStartingWith(third, DELETED);

    expect(view.taskIdsShownSince([fifth, sixth])).toEqual(
      new Set([fifth, sixth]),
    );
    expect(view.downloadsSinceFirstDelete()).toBe(1);
  });

  it.each([
    { finishesFirst: "group", answerOrder: [first, third] },
    { finishesFirst: "single task", answerOrder: [third, first] },
  ])(
    "never shows a deleted group and task again when the $finishesFirst finishes first",
    async ({ answerOrder: [firstAnswered, lastAnswered] }) => {
      const view = await renderTimerListDeletes();

      view.deleteGroup([first, second]);
      view.deleteTask(third);
      await view.waitUntilShown([fourth, fifth, sixth]);
      await view.answerDeleteStartingWith(firstAnswered, DELETED);
      await view.answerDeleteStartingWith(lastAnswered, DELETED);

      expect(view.taskIdsShownSince([fourth, fifth, sixth])).toEqual(
        new Set([fourth, fifth, sixth]),
      );
      expect(view.downloadsSinceFirstDelete()).toBe(1);
    },
  );

  it("brings back only the task that failed, in its place", async () => {
    const view = await renderTimerListDeletes();

    [first, third, fourth].forEach(view.deleteTask);
    await view.waitUntilShown([second, fifth, sixth]);
    await view.answerDeleteStartingWith(third, FAILED);
    await view.waitUntilShown([second, third, fifth, sixth]);
    await view.answerDeleteStartingWith(first, DELETED);
    await view.answerDeleteStartingWith(fourth, DELETED);

    expect(view.taskIdsShownSince([second, fifth, sixth])).toEqual(
      new Set([second, third, fifth, sixth]),
    );
    expect(view.downloadsSinceFirstDelete()).toBe(1);
  });

  it("brings back only the group that failed, in its place", async () => {
    const view = await renderTimerListDeletes();

    view.deleteGroup([second, third]);
    view.deleteTask(fourth);
    await view.waitUntilShown([first, fifth, sixth]);
    await view.answerDeleteStartingWith(second, FAILED);
    await view.waitUntilShown([first, second, third, fifth, sixth]);
    await view.answerDeleteStartingWith(fourth, DELETED);

    expect(view.taskIdsShownSince([first, fifth, sixth])).toEqual(
      new Set([first, second, third, fifth, sixth]),
    );
    expect(view.downloadsSinceFirstDelete()).toBe(1);
  });

  it("downloads the list once when the last delete is the one that fails", async () => {
    const view = await renderTimerListDeletes();

    [first, second].forEach(view.deleteTask);
    await view.waitUntilShown([third, fourth, fifth, sixth]);
    await view.answerDeleteStartingWith(first, DELETED);
    await view.answerDeleteStartingWith(second, FAILED);

    await view.waitUntilShown([second, third, fourth, fifth, sixth]);
    expect(view.downloadsSinceFirstDelete()).toBe(1);
  });
});
