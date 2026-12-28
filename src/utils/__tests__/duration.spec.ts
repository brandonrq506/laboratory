import {
  formatRunningTime,
  formatSeconds,
  minutesToHHmm,
  minutesToHoursAndMinutes,
  secondsToHHmm,
  secondsToRoundedMinutes,
} from "../duration";
import { secondsInDay, secondsInHour } from "date-fns/constants";

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
});

describe("secondsToRoundedMinutes", () => {
  it.each([
    [2700, 45],
    [29, 0],
    [30, 1],
    [-90, -1],
    [-91, -2],
  ])("rounds %d seconds to %d minutes", (seconds, expected) => {
    expect(secondsToRoundedMinutes(seconds)).toBe(expected);
  });

  it("never returns negative zero", () => {
    expect(secondsToRoundedMinutes(-10)).toBe(0);
  });
});

describe("minutesToHoursAndMinutes", () => {
  it.each([
    [0, { hours: 0, minutes: 0 }],
    [1, { hours: 0, minutes: 1 }],
    [60, { hours: 1, minutes: 0 }],
    [61, { hours: 1, minutes: 1 }],
  ])("splits %d minutes", (minutes, expected) => {
    expect(minutesToHoursAndMinutes(minutes)).toEqual(expected);
  });
});

describe("formatSeconds", () => {
  it.each([
    [0, "0s"],
    [59, "59s"],
    [61, "1:01m"],
    [1800, "30m"],
    [secondsInHour, "1h"],
    [secondsInHour + 54, "1:00:54h"],
    [5400, "1:30h"],
    [5400.345, "1:30h"],
    [secondsInDay - 1, "23:59:59h"],
    [secondsInDay, "24h"],
  ])("writes %d seconds as %s", (seconds, expected) => {
    expect(formatSeconds(seconds)).toBe(expected);
  });

  it.each([
    [-60, "−1m"],
    [-5400, "−1:30h"],
    [-0.4, "0s"],
  ])("writes %d seconds as %s instead of throwing", (seconds, expected) => {
    expect(formatSeconds(seconds)).toBe(expected);
  });

  it("writes a missing duration as zero", () => {
    expect(formatSeconds(NaN)).toBe("0s");
  });
});

describe("formatRunningTime", () => {
  it.each([
    [0, "00:00"],
    [45, "00:45"],
    [365, "06:05"],
    [1450, "24:10"],
    [secondsInHour - 1, "59:59"],
  ])("shows %d seconds as minutes and seconds", (seconds, expected) => {
    expect(formatRunningTime(seconds)).toBe(expected);
  });

  it.each([
    [secondsInHour, "01:00h"],
    [secondsInHour + 419, "01:06h"],
    [secondsInHour + 1440, "01:24h"],
    [12 * secondsInHour + 2040, "12:34h"],
  ])("shows %d seconds as hours and minutes", (seconds, expected) => {
    expect(formatRunningTime(seconds)).toBe(expected);
  });

  it.each([
    [-1, "−00:01"],
    [-370, "−06:10"],
    [-(secondsInHour + 360), "−01:06h"],
  ])("puts a minus before %d seconds", (seconds, expected) => {
    expect(formatRunningTime(seconds)).toBe(expected);
  });
});

describe("secondsToHHmm", () => {
  it.each([
    [60, "00:01"],
    [5400, "01:30"],
    [secondsInDay - 1, "23:59"],
    [secondsInDay, "24:00"],
    [-60, "−00:01"],
    [-30, "00:00"],
  ])("writes %d seconds as %s", (seconds, expected) => {
    expect(secondsToHHmm(seconds)).toBe(expected);
  });

  it("is not affected by the clocks changing today", () => {
    vi.stubEnv("TZ", "America/New_York");
    vi.useFakeTimers({ now: new Date(2026, 2, 8, 12) });

    expect(secondsToHHmm(3 * secondsInHour)).toBe("03:00");
  });
});

describe("minutesToHHmm", () => {
  it.each([
    [5, "00:05"],
    [60, "01:00"],
    [84, "01:24"],
    [-66, "−01:06"],
  ])("writes %d minutes as %s", (minutes, expected) => {
    expect(minutesToHHmm(minutes)).toBe(expected);
  });
});
