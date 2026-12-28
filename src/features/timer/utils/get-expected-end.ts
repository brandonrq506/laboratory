import { addSeconds, parseISO } from "date-fns";
import type { InProgressTaskAPI } from "@/features/tasks/types/task";

export const getExpectedEnd = ({
  start_time,
  expected_seconds,
}: InProgressTaskAPI) => addSeconds(parseISO(start_time), expected_seconds);
