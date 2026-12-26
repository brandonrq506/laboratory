import {
  getAnswer,
  getDurationOptions,
  getUsualDuration,
  openActivityForm,
  threeDurationsActivity,
} from "@/test/utils/open-activity-form";
import { screen, waitFor } from "@/test/test-utils";

vi.mock("@/libs/tanstack-devtools", () => ({
  TanStackDevtoolsWrapper: () => null,
}));

type User = Awaited<ReturnType<typeof openActivityForm>>["user"];

const queryAddDuration = () =>
  screen.queryByRole("button", { name: "Add a duration" });

const queryNewDuration = () =>
  screen.queryByLabelText("New duration in minutes");

const typeNewDuration = async (user: User, minutes: string) => {
  await user.click(screen.getByRole("button", { name: "Add a duration" }));
  await user.keyboard(minutes);
};

beforeEach(() => {
  vi.spyOn(window, "scrollTo").mockImplementation(() => {});
});

afterEach(() => vi.restoreAllMocks());

describe("DurationPicker", () => {
  it("shows the saved durations and the usual one", async () => {
    await openActivityForm(threeDurationsActivity);

    expect(getAnswer("It changes")).toBeChecked();
    expect(getDurationOptions()).toEqual([15, 30, 45]);
    expect(getUsualDuration()).toHaveAccessibleName("30 minutes");
  });

  it("asks for the minutes only after choosing to add a duration", async () => {
    const { user } = await openActivityForm(threeDurationsActivity);
    expect(queryNewDuration()).toBeNull();

    await user.click(screen.getByRole("button", { name: "Add a duration" }));

    expect(queryNewDuration()).toHaveFocus();
  });

  it("replaces a duration", async () => {
    const { submitAndWait, user } = await openActivityForm(
      threeDurationsActivity,
    );

    await user.click(screen.getByRole("button", { name: "Remove 45 minutes" }));
    await typeNewDuration(user, "8");
    await user.click(screen.getByRole("button", { name: "Add" }));

    await waitFor(() => expect(getDurationOptions()).toEqual([8, 15, 30]));
    expect(queryNewDuration()).toBeNull();
    expect(await submitAndWait()).toMatchObject({
      exp_seconds: 1800,
      exp_seconds_options: [480, 900, 1800],
    });
  });

  it("adds a duration with Enter, without saving the activity", async () => {
    const { sent, user } = await openActivityForm(threeDurationsActivity);

    await typeNewDuration(user, "90{Enter}");

    await waitFor(() => expect(getDurationOptions()).toEqual([15, 30, 45, 90]));
    expect(sent).toEqual([]);
  });

  it("saves a typed duration that wasn't added yet", async () => {
    const { submitAndWait, user } = await openActivityForm(
      threeDurationsActivity,
    );

    await typeNewDuration(user, "8");

    expect(await submitAndWait()).toMatchObject({
      exp_seconds_options: [480, 900, 1800, 2700],
    });
  });

  it("adds a typed duration when the button that asked for it is tapped again", async () => {
    const { user } = await openActivityForm(threeDurationsActivity);
    await typeNewDuration(user, "8");

    await user.click(screen.getByRole("button", { name: "Add a duration" }));

    await waitFor(() => expect(getDurationOptions()).toEqual([8, 15, 30, 45]));
  });

  it("stops asking when nothing was typed", async () => {
    const { user } = await openActivityForm(threeDurationsActivity);
    await typeNewDuration(user, "{Enter}");

    await waitFor(() => expect(queryNewDuration()).toBeNull());
    expect(getDurationOptions()).toEqual([15, 30, 45]);
  });

  it("forgets a typed duration after changing the answer back and forth", async () => {
    const { submitAndWait, user } = await openActivityForm(
      threeDurationsActivity,
    );
    await typeNewDuration(user, "8");

    await user.click(getAnswer("Same every time"));
    await user.click(getAnswer("It changes"));

    expect(queryNewDuration()).toBeNull();
    expect(await submitAndWait()).toMatchObject({
      exp_seconds_options: [900, 1800, 2700],
    });
  });

  it("offers no more than four and no fewer than two", async () => {
    const { user } = await openActivityForm(threeDurationsActivity);
    await typeNewDuration(user, "60{Enter}");

    await waitFor(() => expect(getDurationOptions()).toEqual([15, 30, 45, 60]));
    expect(
      screen.getByRole("radiogroup", { name: "Durations in minutes" }),
    ).toHaveFocus();
    expect(queryAddDuration()).toBeNull();

    await user.click(screen.getByRole("button", { name: "Remove 60 minutes" }));
    await user.click(screen.getByRole("button", { name: "Remove 30 minutes" }));

    expect(getDurationOptions()).toEqual([15, 45]);
    expect(getUsualDuration()).toHaveAccessibleName("15 minutes");
    expect(queryAddDuration()).toBeVisible();
    expect(screen.queryByRole("button", { name: /^Remove/ })).toBeNull();
  });

  it.each([
    ["30", "This duration is already there"],
    ["0", "Durations go from 1 minute to under a day"],
    ["1440", "Durations go from 1 minute to under a day"],
  ])("can't save a duration of %s", async (minutes, message) => {
    const { sent, submit, user } = await openActivityForm(
      threeDurationsActivity,
    );

    await typeNewDuration(user, minutes);
    await submit();

    expect(await screen.findByText(message)).toBeVisible();
    expect(queryNewDuration()).toBeInvalid();
    expect(getDurationOptions()).toEqual([15, 30, 45]);
    expect(sent).toEqual([]);
  });

  it("clears the warning as soon as the duration is corrected", async () => {
    const { user } = await openActivityForm(threeDurationsActivity);
    await typeNewDuration(user, "30{Enter}");
    expect(
      await screen.findByText("This duration is already there"),
    ).toBeVisible();

    await user.keyboard("0");

    expect(screen.queryByText("This duration is already there")).toBeNull();
  });

  it("clears the warning when the repeated duration is removed", async () => {
    const { user } = await openActivityForm(threeDurationsActivity);
    await typeNewDuration(user, "30{Enter}");
    expect(
      await screen.findByText("This duration is already there"),
    ).toBeVisible();

    await user.click(screen.getByRole("button", { name: "Remove 30 minutes" }));

    expect(screen.queryByText("This duration is already there")).toBeNull();
  });
});
