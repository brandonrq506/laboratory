/**
 * Whole minutes until the Expected Time of a Task is up. Time left is rounded up and time over is
 * rounded down, so the last minute is 1 and the first minute late is 0. It wakes up when the number
 * changes, and when the user returns, because phones pause timers while the page is hidden.
 *
 * `onTimeUp` is called only as it happens, never for a time that ran out before or while the page
 * was hidden. Pass it a stable function.
 */
import { differenceInMilliseconds, differenceInMinutes } from "date-fns";
import { useCallback, useSyncExternalStore } from "react";

import type { InProgressTaskAPI } from "@/features/tasks/types/task";
import { getExpectedEnd } from "../utils/get-expected-end";
import { millisecondsInMinute } from "date-fns/constants";

const SKIP_BEEP_AFTER_MILLISECONDS = 5000;

interface Options {
  onTimeUp: () => void;
}

const getMinutesLeft = (expectedEnd: number) =>
  differenceInMinutes(expectedEnd, Date.now(), { roundingMethod: "ceil" });

const getTimeUntilNextMinute = (expectedEnd: number) => {
  const remainder =
    differenceInMilliseconds(expectedEnd, Date.now()) % millisecondsInMinute;

  return remainder > 0 ? remainder : remainder + millisecondsInMinute;
};

const hasTimeJustRunOut = (expectedEnd: number) => {
  const timeOver = differenceInMilliseconds(Date.now(), expectedEnd);

  return timeOver >= 0 && timeOver < SKIP_BEEP_AFTER_MILLISECONDS;
};

const watchMinutes = (
  expectedEnd: number,
  onChange: () => void,
  onTimeUp: () => void,
) => {
  let nextMinute: ReturnType<typeof setTimeout> | undefined;

  const update = () => {
    clearTimeout(nextMinute);
    nextMinute = setTimeout(() => {
      const isVisible = document.visibilityState === "visible";
      if (isVisible && hasTimeJustRunOut(expectedEnd)) onTimeUp();
      update();
    }, getTimeUntilNextMinute(expectedEnd));

    onChange();
  };

  update();
  document.addEventListener("visibilitychange", update);

  return () => {
    clearTimeout(nextMinute);
    document.removeEventListener("visibilitychange", update);
  };
};

export const useMinutesLeft = (
  task: InProgressTaskAPI,
  { onTimeUp }: Options,
) => {
  const expectedEnd = getExpectedEnd(task).getTime();

  const subscribe = useCallback(
    (onChange: () => void) => watchMinutes(expectedEnd, onChange, onTimeUp),
    [expectedEnd, onTimeUp],
  );

  return useSyncExternalStore(subscribe, () => getMinutesLeft(expectedEnd));
};
