import { describeMinutesLeft } from "../describe-minutes-left";

describe("describeMinutesLeft", () => {
  it.each([
    [1, { amount: "1", label: "min left" }],
    [24, { amount: "24", label: "min left" }],
    [59, { amount: "59", label: "min left" }],
    [60, { amount: "1:00", label: "hours left" }],
    [84, { amount: "1:24", label: "hours left" }],
    [0, { amount: "0", label: "min over" }],
    [-6, { amount: "6", label: "min over" }],
    [-66, { amount: "1:06", label: "hours over" }],
  ])("describes %i minutes left", (minutesLeft, expected) => {
    expect(describeMinutesLeft(minutesLeft)).toEqual(expected);
  });
});
