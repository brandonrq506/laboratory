import type { InProgressTaskAPI } from "./in-progress-task";
import type { Option } from "@/types/core";

export interface InProgressFormType {
  activity: Option | null;
  start_time: InProgressTaskAPI["start_time"];
  note: InProgressTaskAPI["note"];
}
