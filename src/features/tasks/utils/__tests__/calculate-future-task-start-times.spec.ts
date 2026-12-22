import { addSeconds, parseISO, set } from "date-fns";

import { SCHEDULED_LIST_DATE, scheduledTasks } from "@/test/store/tasks";
import { calculateFutureTaskStartTimes } from "../calculate-future-task-start-times";

const NEXT_DATE = "2030-01-16";

describe("future task timeline", () => {
  it.each(["", "25:00", "12:60", "06:3"])(
    "hides estimates for an unset or invalid start (%s)",
    (start) => {
      expect(
        calculateFutureTaskStartTimes(
          scheduledTasks,
          SCHEDULED_LIST_DATE,
          start,
        ),
      ).toBe(scheduledTasks);
    },
  );

  it("anchors to the selected local date and includes every task duration", () => {
    const startsAt = set(parseISO(SCHEDULED_LIST_DATE), {
      hours: 6,
      minutes: 30,
    });
    const result = calculateFutureTaskStartTimes(
      scheduledTasks,
      SCHEDULED_LIST_DATE,
      "06:30",
    );

    expect(result[0].expected_start_time).toEqual(startsAt);
    expect(result[1].expected_start_time).toEqual(
      addSeconds(startsAt, scheduledTasks[0].activity.exp_seconds),
    );
    expect(scheduledTasks[0]).not.toHaveProperty("expected_start_time");
    expect(result[0]).not.toBe(scheduledTasks[0]);
  });

  it("uses the timer's 30-minute fallback for tasks without a duration", () => {
    const tasks = scheduledTasks.slice(0, 2).map((task) => ({
      ...task,
      activity: { ...task.activity, exp_seconds: 0 },
    }));
    const result = calculateFutureTaskStartTimes(
      tasks,
      SCHEDULED_LIST_DATE,
      "23:50",
    );

    expect(result[0].expected_start_time).toEqual(
      set(parseISO(SCHEDULED_LIST_DATE), { hours: 23, minutes: 50 }),
    );
    expect(result[1].expected_start_time).toEqual(
      set(parseISO(NEXT_DATE), { hours: 0, minutes: 20 }),
    );
  });

  it("accepts midnight and recalculates against a different day", () => {
    const result = calculateFutureTaskStartTimes(
      scheduledTasks,
      SCHEDULED_LIST_DATE,
      "00:00",
    );
    const next = calculateFutureTaskStartTimes(
      scheduledTasks,
      NEXT_DATE,
      "00:00",
    );

    expect(result[0].expected_start_time).toEqual(
      parseISO(SCHEDULED_LIST_DATE),
    );
    expect(next[0].expected_start_time).toEqual(parseISO(NEXT_DATE));
  });
});
