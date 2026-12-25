import { INSERT_MODE, type InsertMode } from "../types/task";

interface AddTasksSearch {
  insertMode?: InsertMode;
  newActivity?: string;
}

export const validateAddTasksSearch = ({
  insertMode,
  newActivity,
}: Record<string, unknown>): AddTasksSearch => ({
  insertMode:
    insertMode === INSERT_MODE.PREPEND ? INSERT_MODE.PREPEND : undefined,
  newActivity: typeof newActivity === "string" ? newActivity : undefined,
});
