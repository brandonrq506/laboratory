import type { InProgressTaskAPI } from "./inProgressTask";
import type { Option } from "@/types/core";

export interface InProgressFormType {
  activity: Option | null;
  start_time: InProgressTaskAPI["start_time"];
  note: InProgressTaskAPI["note"];
}
