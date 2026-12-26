import { inProgressTasks } from "@/test/store/tasks";
import { transitionInProgressTaskToCompleted } from "../transition-in-progress-task-to-completed";

import { TASK_STATUS } from "@/features/tasks/types/task";

describe("transitionInProgressTaskToCompleted", () => {
  it("preserves task identity and applies the completed state", () => {
    const task = {
      ...inProgressTasks[0],
      start_time: "2025-05-02T21:16:31.000Z",
    };

    const completedTask = transitionInProgressTaskToCompleted({
      task,
      endTime: "2025-05-02T21:22:29.000Z",
    });

    expect(completedTask).toEqual({
      ...task,
      status: TASK_STATUS.COMPLETED,
      start_time: "2025-05-02T21:17:00.000Z",
      end_time: "2025-05-02T21:22:00.000Z",
    });
  });

  it.each([
    {
      name: "finished the next morning",
      startedAt: new Date(2025, 4, 2, 22, 0),
      finishedAt: new Date(2025, 4, 3, 7, 0),
      expectedStart: new Date(2025, 4, 2, 22, 0),
    },
    {
      name: "started and finished in the last seconds of the day",
      startedAt: new Date(2025, 4, 2, 23, 59, 40),
      finishedAt: new Date(2025, 4, 2, 23, 59, 50),
      expectedStart: new Date(2025, 4, 2, 23, 59),
    },
  ])(
    "ends a task $name at 23:59 of the day it started",
    ({ startedAt, finishedAt, expectedStart }) => {
      const completedTask = transitionInProgressTaskToCompleted({
        task: { ...inProgressTasks[0], start_time: startedAt.toISOString() },
        endTime: finishedAt.toISOString(),
      });

      expect(completedTask).toMatchObject({
        start_time: expectedStart.toISOString(),
        end_time: new Date(2025, 4, 2, 23, 59).toISOString(),
      });
    },
  );
});
