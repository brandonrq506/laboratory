import {
  RUNNING_TASK_STARTED_AT,
  findTimeLeft,
  openFocusScreen,
} from "@/test/utils/open-focus-screen";
import { screen, waitFor } from "@/test/test-utils";

vi.mock("@/libs/tanstack-devtools", () => ({
  TanStackDevtoolsWrapper: () => null,
}));

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(RUNNING_TASK_STARTED_AT);
  vi.spyOn(window, "scrollTo").mockImplementation(() => {});
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

const findTimerPage = () =>
  screen.findByRole("heading", { name: "Scheduled Tasks" });

describe("Opening and leaving the Focus Screen", () => {
  it("fills the screen, without the menu", async () => {
    await openFocusScreen();

    await findTimeLeft();
    expect(
      screen.queryByRole("button", { name: "Open sidebar" }),
    ).not.toBeInTheDocument();
  });

  it("shows the Timer page when its address is opened with no task running", async () => {
    const { router } = await openFocusScreen({ running: [] });

    await router.navigate({ to: "/focus" });

    await waitFor(() => expect(router.state.location.pathname).toBe("/timer"));
    expect(await findTimerPage()).toBeVisible();
  });

  it("returns to the Timer page when closed, and leaves the task running", async () => {
    const { router, savedChanges, user } = await openFocusScreen();
    await findTimeLeft();

    await user.click(screen.getByRole("button", { name: "Close" }));

    expect(await findTimerPage()).toBeVisible();
    expect(router.state.location.pathname).toBe("/timer");
    expect(savedChanges).toEqual([]);
  });
});
