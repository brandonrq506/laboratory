import { restoreTasks } from "../restore-tasks";

const toTasks = (ids: number[]) => ids.map((id) => ({ id }));

describe("restoreTasks", () => {
  it.each([
    { place: "start", previous: [1, 2, 3], ids: [1] },
    { place: "middle", previous: [1, 2, 3], ids: [2] },
    { place: "end", previous: [1, 2, 3], ids: [3] },
    { place: "middle, as a group", previous: [1, 2, 3, 4], ids: [2, 3] },
  ])("puts tasks back at the $place", ({ previous, ids }) => {
    const remaining = previous.filter((id) => !ids.includes(id));

    const result = restoreTasks(toTasks(remaining), toTasks(previous), ids);

    expect(result).toEqual(toTasks(previous));
  });

  it("leaves out other tasks that were removed since", () => {
    const result = restoreTasks(toTasks([4]), toTasks([1, 2, 3, 4]), [2]);

    expect(result).toEqual(toTasks([2, 4]));
  });

  it("keeps an order that changed since", () => {
    const result = restoreTasks(toTasks([4, 1, 3]), toTasks([1, 2, 3, 4]), [2]);

    expect(result).toEqual(toTasks([4, 1, 2, 3]));
  });

  it("does not repeat a task that is already back", () => {
    const list = toTasks([1, 2, 3]);

    expect(restoreTasks(list, list, [2])).toEqual(list);
  });

  it("ignores ids that were not in the previous list", () => {
    const list = toTasks([1, 2]);

    expect(restoreTasks(list, list, [99])).toEqual(list);
  });
});
