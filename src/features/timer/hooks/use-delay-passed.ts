import { useState, useSyncExternalStore } from "react";

const createTimeoutStore = (milliseconds: number) => {
  let hasPassed = false;

  return {
    hasPassed: () => hasPassed,
    subscribe: (onPassed: () => void) => {
      const timeout = setTimeout(() => {
        hasPassed = true;
        onPassed();
      }, milliseconds);

      return () => clearTimeout(timeout);
    },
  };
};

/** Whether the given time has passed since the component was first shown. */
export const useDelayPassed = (milliseconds: number) => {
  const [timeoutStore] = useState(() => createTimeoutStore(milliseconds));

  return useSyncExternalStore(timeoutStore.subscribe, timeoutStore.hasPassed);
};
