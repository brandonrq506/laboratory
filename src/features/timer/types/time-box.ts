import type { InProgressTaskAPI } from "@/features/tasks/types/task";

export type TimeBox = Pick<
  InProgressTaskAPI,
  "start_time" | "expected_seconds"
>;
