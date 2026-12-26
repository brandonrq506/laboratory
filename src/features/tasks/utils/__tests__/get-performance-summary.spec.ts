import {
  makeCompletedDay,
  withChangingTime,
} from "@/test/utils/make-completed-task";
import { PERFORMANCE_TIER } from "../../types/performance-tier";
import { getPerformanceSummary } from "../get-performance-summary";

describe("getPerformanceSummary", () => {
  it("returns zero on time for empty array", () => {
    expect(getPerformanceSummary([])).toEqual({
      total: 0,
      netDelta: 0,
      tier: PERFORMANCE_TIER.ON_TIME,
    });
  });

  it("sums minutes won as ahead", () => {
    expect(getPerformanceSummary(makeCompletedDay([10, -4, -3]))).toEqual({
      total: 3,
      netDelta: 3,
      tier: PERFORMANCE_TIER.AHEAD,
    });
  });

  it("treats any net loss as over, even if tasks were only late", () => {
    expect(getPerformanceSummary(makeCompletedDay([2, -5]))).toEqual({
      total: 2,
      netDelta: -3,
      tier: PERFORMANCE_TIER.OVER,
    });
  });

  it("counts tasks whose time changes without adding their minutes", () => {
    const [workout, ...judged] = makeCompletedDay([-70, 10, -4]);

    expect(
      getPerformanceSummary([...withChangingTime([workout]), ...judged]),
    ).toEqual({ total: 3, netDelta: 6, tier: PERFORMANCE_TIER.AHEAD });
  });

  it("is even on a day with only tasks whose time changes", () => {
    const tasks = withChangingTime(makeCompletedDay([-70, 20]));

    expect(getPerformanceSummary(tasks)).toEqual({
      total: 2,
      netDelta: 0,
      tier: PERFORMANCE_TIER.ON_TIME,
    });
  });

  it("returns on time when wins and losses cancel out", () => {
    expect(getPerformanceSummary(makeCompletedDay([5, -5]))).toEqual({
      total: 2,
      netDelta: 0,
      tier: PERFORMANCE_TIER.ON_TIME,
    });
  });
});
