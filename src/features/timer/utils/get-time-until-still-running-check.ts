import { differenceInMilliseconds, subSeconds } from "date-fns";

import type { InProgressTaskAPI } from "@/features/tasks/types/task";
import { getExpectedEnd } from "./get-expected-end";

const CHECK_RUNNING_SECONDS_BEFORE_END = 10;

/**
 * Milliseconds until the server is asked if the Task in progress is still running, shortly before
 * its Expected Time is up and early enough to renew the session first. The user may have finished
 * or changed it on another device.
 *
 * @returns False once that moment has passed, so each end is checked only once. Opening the Focus
 * Screen always asks the server, which covers a Task opened after that moment.
 */
export const getTimeUntilStillRunningCheck = (
  task: InProgressTaskAPI | undefined,
) => {
  if (!task) return false;

  const checkAt = subSeconds(
    getExpectedEnd(task),
    CHECK_RUNNING_SECONDS_BEFORE_END,
  );
  const timeUntilCheck = differenceInMilliseconds(checkAt, Date.now());

  return timeUntilCheck > 0 && timeUntilCheck;
};
