import { PERFORMANCE_TIER } from "../../types/performance-tier";
import { getPerformanceDelta } from "../get-performance-delta";

const expectedTime = { expected_seconds: 1800 };

describe("getPerformanceDelta", () => {
  it("finishing early is ahead with positive minutes", () => {
    expect(
      getPerformanceDelta({ ...expectedTime, duration_seconds: 1500 }),
    ).toEqual({
      minutes: 5,
      tier: PERFORMANCE_TIER.AHEAD,
    });
  });

  it("finishing exactly on expected time is on time", () => {
    expect(
      getPerformanceDelta({ ...expectedTime, duration_seconds: 1800 }),
    ).toEqual({
      minutes: 0,
      tier: PERFORMANCE_TIER.ON_TIME,
    });
  });

  it("is late from the first minute lost", () => {
    expect(
      getPerformanceDelta({ ...expectedTime, duration_seconds: 1860 }),
    ).toEqual({
      minutes: -1,
      tier: PERFORMANCE_TIER.LATE,
    });
  });

  it("is still late after four times the expected time", () => {
    expect(
      getPerformanceDelta({ ...expectedTime, duration_seconds: 7200 }),
    ).toEqual({
      minutes: -90,
      tier: PERFORMANCE_TIER.LATE,
    });
  });

  it("rounds legacy durations with seconds to nearest minute", () => {
    expect(
      getPerformanceDelta({ ...expectedTime, duration_seconds: 1780 }),
    ).toEqual({
      minutes: 0,
      tier: PERFORMANCE_TIER.ON_TIME,
    });
    expect(
      getPerformanceDelta({ ...expectedTime, duration_seconds: 1820 }),
    ).toEqual({
      minutes: 0,
      tier: PERFORMANCE_TIER.ON_TIME,
    });
    expect(
      getPerformanceDelta({ ...expectedTime, duration_seconds: 1740 }),
    ).toEqual({
      minutes: 1,
      tier: PERFORMANCE_TIER.AHEAD,
    });
  });
});
