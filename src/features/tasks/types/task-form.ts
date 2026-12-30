import type { CompletedTaskAPI, InProgressTaskAPI, TASK_STATUS } from "./task";
import type { ActivityWithCategory } from "@/features/activities/types/activity";
import type { Option } from "@/types/core/option";

export interface ActivityDurationOption extends Option {
  activity: ActivityWithCategory;
  expectedSeconds?: number;
}

export interface StartTaskForm {
  activity: ActivityDurationOption | null;
}

export interface NewTaskForm {
  activity: Option | null;
  end_time: string;
  note: string;
  status: typeof TASK_STATUS.COMPLETED;
  start_time: string;
}

export type CompletedTaskFormType = Pick<
  CompletedTaskAPI,
  "start_time" | "end_time"
> & {
  activity: Option | null;
  expected_seconds: number;
  note: string;
};

export interface InProgressFormType {
  activity: Option | null;
  expected_seconds: InProgressTaskAPI["expected_seconds"];
  start_time: InProgressTaskAPI["start_time"];
  note: InProgressTaskAPI["note"];
}

export interface ScheduleForm {
  expected_seconds: number;
  note: string;
  scheduled_at: string;
}
