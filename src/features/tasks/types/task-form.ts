import type { CompletedTaskAPI, InProgressTaskAPI, TASK_STATUS } from "./task";
import type { Option } from "@/types/core";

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
  note: string;
};

export interface InProgressFormType {
  activity: Option | null;
  start_time: InProgressTaskAPI["start_time"];
  note: InProgressTaskAPI["note"];
}

export interface ScheduleForm {
  note: string;
  scheduled_at: string;
}
