import type { ActivityWithCategory } from "@/features/activities/types/activity";
import type { BaseEntity } from "@/types/core/base-entity";
import type { ObjectValues } from "@/types/core/object-values";

export const TASK_STATUS = {
  SCHEDULED: "scheduled",
  COMPLETED: "completed",
  IN_PROGRESS: "in_progress",
} as const;

export type TaskStatus = ObjectValues<typeof TASK_STATUS>;

export interface BaseTaskAPI extends BaseEntity {
  activity: ActivityWithCategory;
  expected_seconds: number;
  note: string;
  optional_name: string | null;
  scheduled_at: string | null;
  status: TaskStatus;
  position: string | null;
  routine_application: {
    id: number;
    routine_id: number | null;
    routine_name: string;
  } | null;
}

export interface ScheduledTaskAPI extends BaseTaskAPI {
  status: typeof TASK_STATUS.SCHEDULED;
  start_time: null;
  scheduled_at: string;
  end_time: null;
  position: string;
}

export interface InProgressTaskAPI extends BaseTaskAPI {
  status: typeof TASK_STATUS.IN_PROGRESS;
  start_time: string;
  end_time: null;
  position: null;
}

export interface CompletedTaskAPI extends BaseTaskAPI {
  status: typeof TASK_STATUS.COMPLETED;
  start_time: string;
  end_time: string;
  position: null;
}

export type TaskAPI = ScheduledTaskAPI | InProgressTaskAPI | CompletedTaskAPI;

export interface ScheduledTaskPreview extends ScheduledTaskAPI {
  expected_start_time?: Date;
}

export interface ScheduledTaskWithEST extends ScheduledTaskPreview {
  expected_start_time: Date;
}

export const INSERT_MODE = {
  APPEND: "append",
  PREPEND: "prepend",
} as const;

export type InsertMode = ObjectValues<typeof INSERT_MODE>;

export interface TaskPlacement {
  insertMode: InsertMode;
  scheduledAt?: string;
}

export interface TaskEditableColumns {
  activity_id: number;
  end_time: string;
  expected_seconds: number;
  note: string;
  scheduled_at: string;
  start_time: string;
}

export type TaskPatchPayload = Partial<TaskEditableColumns>;

export interface CompletedTaskPostPayload extends Pick<
  TaskEditableColumns,
  "activity_id" | "start_time" | "end_time" | "note"
> {
  status: typeof TASK_STATUS.COMPLETED;
}
