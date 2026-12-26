import type { ScheduledTaskAPI } from "../types/task";
import { arrayMoveSpan } from "./array-move-span";

export const moveTasksAfter = (
  tasks: readonly ScheduledTaskAPI[],
  movedIds: number[],
  previousTaskId: number | null,
) => {
  const moved = new Set(movedIds);
  const otherTasks = tasks.filter(({ id }) => !moved.has(id));
  const previousIndex = otherTasks.findIndex(({ id }) => id === previousTaskId);

  return arrayMoveSpan(tasks, moved, previousIndex + 1);
};
