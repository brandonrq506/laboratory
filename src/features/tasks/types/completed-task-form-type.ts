import type { CompletedTaskAPI } from "./completed-task";
import type { Option } from "@/types/core";

export type CompletedTaskFormType = Pick<
  CompletedTaskAPI,
  "start_time" | "end_time"
> & {
  activity: Option | null;
  note: string;
};
