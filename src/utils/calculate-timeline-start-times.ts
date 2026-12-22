import { addSeconds } from "date-fns";

/** Derive a timeline in list order without mutating items or the starting date. */
export const calculateTimelineStartTimes = <T>(
  items: readonly T[],
  startsAt: Date,
  durationSeconds: (item: T) => number,
) => {
  let nextStart = startsAt;

  return items.map((item) => {
    const expected_start_time = new Date(nextStart);
    nextStart = addSeconds(nextStart, durationSeconds(item));
    return { ...item, expected_start_time };
  });
};
