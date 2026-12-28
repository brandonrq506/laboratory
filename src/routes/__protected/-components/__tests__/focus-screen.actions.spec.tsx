import { act, screen, waitFor } from "@/test/test-utils";
import {
  findTimeLeft,
  focusedTask,
  nextTask,
  openFocusScreen,
  taskAfterNext,
} from "@/test/utils/open-focus-screen";
import { TASK_STATUS } from "@/features/tasks/types/task";

vi.mock("@/libs/tanstack-devtools", () => ({
  TanStackDevtoolsWrapper: () => null,
}));

const NOW = "2030-01-15T14:36:10.000Z";

beforeEach(() => {
  vi.useFakeTimers({ now: new Date(NOW), toFake: ["Date"] });
  vi.spyOn(window, "scrollTo").mockImplementation(() => {});
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

const findFinish = () => screen.findByRole("button", { name: "Finish" });

const startNextName = ({ activity }: typeof nextTask) =>
  `Start next: ${activity.name}`;

const findStartNext = (task = nextTask) =>
  screen.findByRole("button", { name: startNextName(task) });

const findTaskName = ({ activity }: { activity: { name: string } }) =>
  screen.findByRole("heading", { name: activity.name });

describe("Finish", () => {
  it("waits on the Focus Screen until the task is saved, then returns to the Timer page", async () => {
    const { holdChanges, router, savedChanges, user } = await openFocusScreen();
    const release = holdChanges();

    await user.click(await findFinish());

    const loading = await screen.findByRole("button", { name: /loading/i });
    expect(loading).toBeDisabled();
    expect(await findStartNext()).toBeDisabled();
    expect(router.state.location.pathname).toBe("/focus");

    release();

    await waitFor(() => expect(router.state.location.pathname).toBe("/timer"));
    expect(
      await screen.findByRole("button", { name: "Start Button" }),
    ).toBeVisible();
    expect(savedChanges).toEqual([
      expect.objectContaining({
        id: focusedTask.id,
        status: TASK_STATUS.COMPLETED,
        end_time: "2030-01-15T14:36:00.000Z",
      }),
    ]);
  });

  it("keeps the task running and offers a retry when it can't be saved", async () => {
    const { acceptChanges, failChanges, router, statusOf, user } =
      await openFocusScreen();
    failChanges();

    await user.click(await findFinish());

    const retry = await screen.findByRole("button", { name: "Retry" });
    expect(await findTimeLeft()).toHaveTextContent("24min left");
    expect(statusOf(focusedTask.id)).toBe(TASK_STATUS.IN_PROGRESS);

    acceptChanges();
    await user.click(retry);

    await waitFor(() => expect(router.state.location.pathname).toBe("/timer"));
    expect(statusOf(focusedTask.id)).toBe(TASK_STATUS.COMPLETED);
  });

  it("is the only choice when nothing is scheduled", async () => {
    await openFocusScreen({ waiting: [] });

    await findFinish();
    expect(
      screen.queryByRole("button", { name: /^Start next/ }),
    ).not.toBeInTheDocument();
  });
});

describe("Start next", () => {
  it("completes the task and shows the first scheduled one, before it is saved", async () => {
    const { holdChanges, router, statusOf, user } = await openFocusScreen();
    const release = holdChanges();

    await user.click(await findStartNext());

    expect(await findTaskName(nextTask)).toBeVisible();
    expect(await findTimeLeft()).toHaveTextContent("5min left");
    expect(await findStartNext(taskAfterNext)).toBeDisabled();
    expect(await findFinish()).toBeDisabled();

    release();

    await waitFor(async () =>
      expect(await findStartNext(taskAfterNext)).toBeEnabled(),
    );
    expect(router.state.location.pathname).toBe("/focus");
    expect(statusOf(focusedTask.id)).toBe(TASK_STATUS.COMPLETED);
    expect(statusOf(nextTask.id)).toBe(TASK_STATUS.IN_PROGRESS);
  });

  it("shows the previous task again when it can't be saved", async () => {
    const { failChanges, holdChanges, user } = await openFocusScreen();
    const release = holdChanges();
    failChanges();

    await user.click(await findStartNext());
    expect(await findTaskName(nextTask)).toBeVisible();
    release();

    expect(await findTaskName(focusedTask)).toBeVisible();
    expect(await findStartNext()).toBeEnabled();
  });

  it("doesn't carry a failed Finish over to the next task", async () => {
    const { acceptChanges, failChanges, user } = await openFocusScreen();
    failChanges();
    await user.click(await findFinish());
    await screen.findByRole("button", { name: "Retry" });

    acceptChanges();
    await user.click(await findStartNext());

    expect(await findTaskName(nextTask)).toBeVisible();
    expect(await findFinish()).toBeVisible();
  });
});

it("disables both buttons without a connection, and keeps showing the time", async () => {
  await openFocusScreen();
  await findFinish();

  act(() => {
    window.dispatchEvent(new Event("offline"));
  });

  expect(await findFinish()).toBeDisabled();
  expect(await findStartNext()).toBeDisabled();
  expect(await findTimeLeft()).toHaveTextContent("24min left");
});
