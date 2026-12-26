import {
  SUGGESTED_DURATIONS,
  addDuration,
  isValidDuration,
  removeDuration,
  replaceClosestWithUsual,
} from "../durations";

describe("addDuration", () => {
  it("keeps the durations from shortest to longest", () => {
    const durations = addDuration({ options: [15, 30, 60], usual: 30 }, 8);

    expect(durations).toEqual({ options: [8, 15, 30, 60], usual: 30 });
  });
});

describe("removeDuration", () => {
  it.each([
    { removed: 45, usual: 30, reason: "keeps the usual one" },
    { removed: 30, usual: 15, reason: "picks the shorter of two as close" },
  ])("$reason when $removed is removed", ({ removed, usual }) => {
    expect(removeDuration(SUGGESTED_DURATIONS, removed).usual).toBe(usual);
  });

  it("marks the closest remaining one when the usual one is removed", () => {
    const durations = removeDuration({ options: [8, 30, 45], usual: 30 }, 30);

    expect(durations).toEqual({ options: [8, 45], usual: 45 });
  });
});

describe("replaceClosestWithUsual", () => {
  it.each([
    { minutes: 45, options: [15, 30, 45, 60] },
    { minutes: 20, options: [20, 30, 45, 60] },
    { minutes: 5, options: [5, 30, 45, 60] },
    { minutes: 270, options: [15, 30, 45, 270] },
  ])("offers $options for a usual time of $minutes", ({ minutes, options }) => {
    expect(replaceClosestWithUsual(SUGGESTED_DURATIONS, minutes)).toEqual({
      options,
      usual: minutes,
    });
  });
});

describe("isValidDuration", () => {
  it.each([
    [0, false],
    [1, true],
    [7.5, false],
    [1439, true],
    [1440, false],
    [NaN, false],
  ])("answers for %s minutes: %s", (minutes, isValid) => {
    expect(isValidDuration(minutes)).toBe(isValid);
  });
});
