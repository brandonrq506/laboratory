import type { ScheduledTaskAPI } from "./scheduled-task";

export interface ScheduledTaskWithEST extends ScheduledTaskAPI {
  expected_start_time: Date;
}
