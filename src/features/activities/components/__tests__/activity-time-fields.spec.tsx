import {
  getAnswer,
  getDurationOptions,
  getUsualDuration,
  openActivityForm,
  sameTimeActivity,
  threeDurationsActivity,
} from "@/test/utils/open-activity-form";
import { screen } from "@/test/test-utils";

vi.mock("@/libs/tanstack-devtools", () => ({
  TanStackDevtoolsWrapper: () => null,
}));

beforeEach(() => {
  vi.spyOn(window, "scrollTo").mockImplementation(() => {});
});

afterEach(() => vi.restoreAllMocks());

describe("ActivityTimeFields", () => {
  it("starts with the same time every time", async () => {
    await openActivityForm();

    expect(getAnswer("Same every time")).toBeChecked();
    expect(screen.getByLabelText("Exp. Hours")).toBeVisible();
    expect(screen.getByLabelText("Exp. Minutes")).toBeVisible();
    expect(screen.queryByRole("radiogroup")).toBeNull();
  });

  it("suggests durations for a new activity whose time changes", async () => {
    const { user } = await openActivityForm();

    await user.click(getAnswer("It changes"));

    expect(getDurationOptions()).toEqual([15, 30, 45, 60]);
    expect(getUsualDuration()).toHaveAccessibleName("30 minutes");
    expect(screen.queryByLabelText("Exp. Hours")).toBeNull();
    expect(screen.queryByLabelText("Exp. Minutes")).toBeNull();
  });

  it("includes the current time of an existing activity as the usual one", async () => {
    const { submitAndWait, user } = await openActivityForm(sameTimeActivity);

    await user.click(getAnswer("It changes"));

    expect(getDurationOptions()).toEqual([20, 30, 45, 60]);
    expect(getUsualDuration()).toHaveAccessibleName("20 minutes");
    expect(await submitAndWait()).toMatchObject({
      exp_seconds: 1200,
      exp_seconds_options: [1200, 1800, 2700, 3600],
    });
  });

  it("keeps the usual duration when going back to the same time", async () => {
    const { submitAndWait, user } = await openActivityForm(
      threeDurationsActivity,
    );

    await user.click(screen.getByRole("radio", { name: "45 minutes" }));
    await user.click(getAnswer("Same every time"));

    expect(screen.getByLabelText("Exp. Hours")).toHaveValue(0);
    expect(screen.getByLabelText("Exp. Minutes")).toHaveValue(45);
    expect(await submitAndWait()).toMatchObject({
      exp_seconds: 2700,
      exp_seconds_options: [],
    });
  });

  it("keeps the durations when the answer changes back and forth", async () => {
    const { user } = await openActivityForm(threeDurationsActivity);

    await user.click(getAnswer("Same every time"));
    await user.click(getAnswer("It changes"));

    expect(getDurationOptions()).toEqual([15, 30, 45]);
    expect(getUsualDuration()).toHaveAccessibleName("30 minutes");
  });
});
