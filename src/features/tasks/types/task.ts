import type { CompletedTaskAPI } from "./completed-task";
import type { InProgressTaskAPI } from "./in-progress-task";
import type { ScheduledTaskAPI } from "./scheduled-task";

export type TaskAPI = ScheduledTaskAPI | InProgressTaskAPI | CompletedTaskAPI;
