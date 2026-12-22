import type { TASK_STATUS } from "./task-status";
import type { TaskEditableColumns } from "./task-editable-columns";

export interface CompletedTaskPostPayload extends Pick<
  TaskEditableColumns,
  "activity_id" | "start_time" | "end_time" | "note"
> {
  status: typeof TASK_STATUS.COMPLETED;
}
