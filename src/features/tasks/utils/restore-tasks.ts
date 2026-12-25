/**
 * Puts the tasks with these ids back into `tasks`, each one before the task that
 * followed it in `previousTasks`. Tasks already in `tasks` stay where they are.
 */
import type { BaseTaskAPI } from "../types/task";

type WithId = Pick<BaseTaskAPI, "id">;

const hasId = (tasks: WithId[], id: number) =>
  tasks.some((task) => task.id === id);

export const restoreTasks = <T extends WithId>(
  tasks: T[],
  previousTasks: T[],
  taskIds: number[],
) =>
  previousTasks.reduce((restored, task, index) => {
    if (!taskIds.includes(task.id) || hasId(restored, task.id)) return restored;

    const nextTask = previousTasks
      .slice(index + 1)
      .find(({ id }) => hasId(restored, id));
    const insertAt = nextTask
      ? restored.findIndex(({ id }) => id === nextTask.id)
      : restored.length;

    return restored.toSpliced(insertAt, 0, task);
  }, tasks);
