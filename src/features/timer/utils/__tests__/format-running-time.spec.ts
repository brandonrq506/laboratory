import { formatRunningTime } from "../format-running-time";
import { secondsInHour } from "date-fns/constants";

describe("formatRunningTime", () => {
  it.each([
    [0, "0:00"],
    [45, "0:45"],
    [6 * 60 + 5, "6:05"],
    [24 * 60 + 10, "24:10"],
    [secondsInHour - 1, "59:59"],
  ])("shows %i seconds as minutes and seconds", (seconds, expected) => {
    expect(formatRunningTime(seconds)).toBe(expected);
  });

  it.each([
    [secondsInHour, "1:00h"],
    [secondsInHour + 6 * 60 + 59, "1:06h"],
    [secondsInHour + 24 * 60, "1:24h"],
    [12 * secondsInHour + 34 * 60, "12:34h"],
  ])("shows %i seconds as hours and minutes", (seconds, expected) => {
    expect(formatRunningTime(seconds)).toBe(expected);
  });

  it.each([
    [-1, "−0:01"],
    [-(6 * 60 + 10), "−6:10"],
    [-(secondsInHour + 6 * 60), "−1:06h"],
  ])("puts a minus before %i seconds", (seconds, expected) => {
    expect(formatRunningTime(seconds)).toBe(expected);
  });
});
