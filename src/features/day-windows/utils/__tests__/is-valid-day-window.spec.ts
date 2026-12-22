import { isValidDayWindow } from "../is-valid-day-window";

describe("isValidDayWindow", () => {
  it.each([
    { day_start: "06:00", day_end: "22:00", expected: true },
    { day_start: "09:59", day_end: "10:00", expected: true },
    { day_start: "08:00", day_end: "08:00", expected: false },
    { day_start: "10:00", day_end: "09:59", expected: false },
    { day_start: "08:00", day_end: null, expected: true },
    { day_start: null, day_end: "08:00", expected: true },
    { day_start: null, day_end: null, expected: true },
  ])(
    "is $expected for $day_start to $day_end",
    ({ day_start, day_end, expected }) => {
      expect(isValidDayWindow({ day_start, day_end })).toBe(expected);
    },
  );
});
