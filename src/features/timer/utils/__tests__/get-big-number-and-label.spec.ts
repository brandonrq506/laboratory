import { getBigNumberAndLabel } from "../get-big-number-and-label";

describe("getBigNumberAndLabel", () => {
  it.each([
    [1, { bigNumber: "1", label: "min left" }],
    [24, { bigNumber: "24", label: "min left" }],
    [59, { bigNumber: "59", label: "min left" }],
    [60, { bigNumber: "01:00", label: "hours left" }],
    [84, { bigNumber: "01:24", label: "hours left" }],
    [0, { bigNumber: "0", label: "time's up" }],
    [-1, { bigNumber: "1", label: "min over" }],
    [-6, { bigNumber: "6", label: "min over" }],
    [-66, { bigNumber: "01:06", label: "hours over" }],
  ])("splits %i minutes left", (minutesLeft, expected) => {
    expect(getBigNumberAndLabel(minutesLeft)).toEqual(expected);
  });
});
