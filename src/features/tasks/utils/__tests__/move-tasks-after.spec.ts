import { moveTasksAfter } from "../move-tasks-after";
import { scheduledTasks } from "@/test/store/tasks";

const [first, second, third, fourth] = scheduledTasks;
const tasks = [first, second, third, fourth];

describe("moveTasksAfter", () => {
  it("moves one task below the given one", () => {
    expect(moveTasksAfter(tasks, [first.id], third.id)).toEqual([
      second,
      third,
      first,
      fourth,
    ]);
  });

  it("moves several tasks together and keeps their order", () => {
    expect(moveTasksAfter(tasks, [third.id, fourth.id], first.id)).toEqual([
      first,
      third,
      fourth,
      second,
    ]);
  });

  it("moves to the top when there is no previous task", () => {
    expect(moveTasksAfter(tasks, [third.id], null)).toEqual([
      third,
      first,
      second,
      fourth,
    ]);
  });
});
