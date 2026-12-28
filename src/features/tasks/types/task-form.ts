import type { CompletedTaskAPI, InProgressTaskAPI, TASK_STATUS } from "./task";
import type { Option } from "@/types/core/option";

export interface NewTaskForm {
  activity: Option | null;
  end_time: string;
  note: string;
  status: typeof TASK_STATUS.COMPLETED;
  start_time: string;
}

export interface TaskActivityFormValues {
  activity: Option | null;
  expected_seconds: number;
}

export interface CompletedTaskFormType extends TaskActivityFormValues {
  end_time: CompletedTaskAPI["end_time"];
  note: CompletedTaskAPI["note"];
  start_time: CompletedTaskAPI["start_time"];
}

export interface InProgressFormType extends TaskActivityFormValues {
  start_time: InProgressTaskAPI["start_time"];
  note: InProgressTaskAPI["note"];
}

export interface ScheduleForm {
  expected_seconds: number;
  note: string;
  scheduled_at: string;
}
