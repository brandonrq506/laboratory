import { QueryClient } from "@tanstack/react-query";

import { activateScheduledTask, completeInProgressTask } from "../orchestrator";
import { inProgressTasks, scheduledTasks } from "@/test/store/tasks";
import {
  inProgressTasksQueryOptions,
  taskByIdQueryOptions,
  timerScheduledTasksQueryOptions,
  todayCompletedTasksQueryOptions,
} from "../queries";

describe("completeInProgressTask", () => {
  it("leaves the running task alone when asked to complete another one", () => {
    const queryClient = new QueryClient();
    const inProgressKey = inProgressTasksQueryOptions().queryKey;
    const runningTask = inProgressTasks[0];
    queryClient.setQueryData(inProgressKey, [runningTask]);

    completeInProgressTask({
      qc: queryClient,
      taskId: scheduledTasks[0].id,
      timestamp: "2025-05-02T22:00:00.000Z",
    });

    expect(queryClient.getQueryData(inProgressKey)).toEqual([runningTask]);
    expect(
      queryClient.getQueryData(todayCompletedTasksQueryOptions().queryKey),
    ).toBeUndefined();
  });
});

describe("activateScheduledTask", () => {
  it("preserves the completed task real id", () => {
    const queryClient = new QueryClient();
    const inProgressTask = inProgressTasks[0];
    const scheduledTask = scheduledTasks[0];

    queryClient.setQueryData(inProgressTasksQueryOptions().queryKey, [
      inProgressTask,
    ]);
    queryClient.setQueryData(timerScheduledTasksQueryOptions().queryKey, [
      scheduledTask,
    ]);

    activateScheduledTask({
      qc: queryClient,
      taskIdToActivate: scheduledTask.id,
      timestamp: "2025-05-02T22:00:00.000Z",
    });

    const completedTasks = queryClient.getQueryData(
      todayCompletedTasksQueryOptions().queryKey,
    );

    expect(completedTasks?.[0].id).toBe(inProgressTask.id);
    expect(
      queryClient.getQueryData(
        taskByIdQueryOptions(inProgressTask.id).queryKey,
      ),
    ).toMatchObject({ id: inProgressTask.id });
  });
});
