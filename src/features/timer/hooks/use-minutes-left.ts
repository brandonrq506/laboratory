/**
 * Whole minutes until the Expected Time of a Task is up. Time left is rounded up and time over is
 * rounded down, so the last minute is 1 and the first minute late is 0. It wakes up when the number
 * changes, and when the user returns, because phones pause timers while the page is hidden.
 */
import { differenceInMilliseconds, differenceInMinutes } from "date-fns";
import { useCallback, useSyncExternalStore } from "react";

import type { InProgressTaskAPI } from "@/features/tasks/types/task";
import { getExpectedEnd } from "../utils/get-expected-end";
import { millisecondsInMinute } from "date-fns/constants";

const getMinutesLeft = (expectedEnd: number) =>
  differenceInMinutes(expectedEnd, Date.now(), { roundingMethod: "ceil" });

const getTimeUntilNextMinute = (expectedEnd: number) => {
  const remainder =
    differenceInMilliseconds(expectedEnd, Date.now()) % millisecondsInMinute;

  return remainder > 0 ? remainder : remainder + millisecondsInMinute;
};

const watchMinutes = (expectedEnd: number, onChange: () => void) => {
  let nextMinute: ReturnType<typeof setTimeout> | undefined;

  const update = () => {
    clearTimeout(nextMinute);
    nextMinute = setTimeout(update, getTimeUntilNextMinute(expectedEnd));
    onChange();
  };

  update();
  document.addEventListener("visibilitychange", update);

  return () => {
    clearTimeout(nextMinute);
    document.removeEventListener("visibilitychange", update);
  };
};

export const useMinutesLeft = (task: InProgressTaskAPI) => {
  const expectedEnd = getExpectedEnd(task).getTime();

  const subscribe = useCallback(
    (onChange: () => void) => watchMinutes(expectedEnd, onChange),
    [expectedEnd],
  );

  return useSyncExternalStore(subscribe, () => getMinutesLeft(expectedEnd));
};
