import {
  FakeAudioContext,
  closeAudio,
  playTone,
} from "@/test/utils/fake-audio";
import {
  RUNNING_TASK_STARTED_AT,
  findTimeLeft,
  focusedTask,
  nextTask,
  openFocusScreen,
  taskAfterNext,
} from "@/test/utils/open-focus-screen";
import { act, screen, waitFor } from "@/test/test-utils";
import { addSeconds, parseISO } from "date-fns";
import { secondsInHour, secondsInMinute } from "date-fns/constants";

import { HttpResponse, http } from "msw";
import { NOTIFICATION_DURATION } from "@/constants/durations";
import { TASK_STATUS } from "@/features/tasks/types/task";
import { apiRoutes } from "@/test/handlers/api-routes";
import { server } from "@/test/server";

vi.mock("@/libs/tanstack-devtools", () => ({
  TanStackDevtoolsWrapper: () => null,
}));

const TWO_BEEPS = 2;

const passSeconds = (seconds: number) =>
  act(() => vi.advanceTimersByTimeAsync(seconds * 1000));

const openWithSecondsLeft = async (
  secondsLeft: number,
  options?: Parameters<typeof openFocusScreen>[0],
) => {
  vi.setSystemTime(
    addSeconds(parseISO(RUNNING_TASK_STARTED_AT), secondsInHour - secondsLeft),
  );
  const app = await openFocusScreen(options);
  await findTimeLeft();
  app.onRunningTaskRequest.mockClear();

  return app;
};

beforeEach(() => {
  vi.useFakeTimers({ shouldAdvanceTime: true });
  vi.stubGlobal("AudioContext", FakeAudioContext);
  vi.spyOn(window, "scrollTo").mockImplementation(() => {});
  playTone.mockClear();
  closeAudio.mockClear();
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("When time is up", () => {
  it("beeps twice, once, and turns the number red", async () => {
    await openWithSecondsLeft(30);
    const number = () => screen.getByRole("timer").firstElementChild;
    expect(number()).not.toHaveClass("text-danger-text");

    await passSeconds(30);

    expect(playTone).toHaveBeenCalledTimes(TWO_BEEPS);
    expect(await findTimeLeft()).toHaveTextContent("0time's up");
    expect(number()).toHaveClass("text-danger-text");

    await passSeconds(secondsInMinute);

    expect(await findTimeLeft()).toHaveTextContent("1min over");
    expect(playTone).toHaveBeenCalledTimes(TWO_BEEPS);
  });

  it("beeps for the next task too", async () => {
    const { user } = await openWithSecondsLeft(60);

    await user.click(
      await screen.findByRole("button", { name: /^Start next/ }),
    );
    await screen.findByRole("heading", { name: nextTask.activity.name });
    await passSeconds(nextTask.expected_seconds - 20);
    expect(playTone).not.toHaveBeenCalled();
    await passSeconds(20);

    expect(playTone).toHaveBeenCalledTimes(TWO_BEEPS);
  });

  it("stays quiet for a task that was already late", async () => {
    await openWithSecondsLeft(-5);

    await passSeconds(2 * secondsInMinute);

    expect(playTone).not.toHaveBeenCalled();
  });

  it("stays quiet after leaving the Focus Screen", async () => {
    const { user } = await openWithSecondsLeft(30);

    await user.click(screen.getByRole("button", { name: "Close" }));
    await screen.findByRole("heading", { name: "Scheduled Tasks" });
    await passSeconds(60);

    expect(playTone).not.toHaveBeenCalled();
    expect(closeAudio).toHaveBeenCalled();
  });
});

describe("Changes made on another device", () => {
  it("asks the server once, 10 seconds before the end", async () => {
    const { onRunningTaskRequest } = await openWithSecondsLeft(40);

    await passSeconds(25);
    expect(onRunningTaskRequest).not.toHaveBeenCalled();
    await passSeconds(15);

    expect(onRunningTaskRequest).toHaveBeenCalledTimes(1);
    expect(playTone).toHaveBeenCalledTimes(TWO_BEEPS);
  });

  it("returns to the Timer page without beeping when the task was finished", async () => {
    const { changeOnAnotherDevice, router } = await openWithSecondsLeft(40);

    changeOnAnotherDevice(focusedTask.id, { status: TASK_STATUS.COMPLETED });
    await passSeconds(32);

    await waitFor(() => expect(router.state.location.pathname).toBe("/timer"));
    await passSeconds(30);
    expect(playTone).not.toHaveBeenCalled();
  });

  it("notices a task finished just before opening, in its last seconds", async () => {
    const { changeOnAnotherDevice, router, user } =
      await openWithSecondsLeft(8);
    await user.click(screen.getByRole("button", { name: "Close" }));
    await screen.findByRole("heading", { name: "Scheduled Tasks" });

    changeOnAnotherDevice(focusedTask.id, { status: TASK_STATUS.COMPLETED });
    await user.click(screen.getByRole("link", { name: "Open Focus Screen" }));
    await passSeconds(10);

    expect(router.state.location.pathname).toBe("/timer");
    expect(playTone).not.toHaveBeenCalled();
  });

  it("shows the task that is running now without beeping", async () => {
    const { startOnAnotherDevice } = await openWithSecondsLeft(40);

    startOnAnotherDevice(nextTask.id, new Date().toISOString());
    await passSeconds(60);

    expect(
      await screen.findByRole("heading", { name: nextTask.activity.name }),
    ).toBeVisible();
    expect(
      await screen.findByRole("button", {
        name: `Start next: ${taskAfterNext.activity.name}`,
      }),
    ).toBeEnabled();
    expect(playTone).not.toHaveBeenCalled();
  });

  it("asks again and beeps at the new end when minutes were added", async () => {
    const { changeOnAnotherDevice, onRunningTaskRequest } =
      await openWithSecondsLeft(40);

    changeOnAnotherDevice(focusedTask.id, {
      expected_seconds: secondsInHour + 5 * secondsInMinute,
    });
    await passSeconds(60);
    expect(await findTimeLeft()).toHaveTextContent("5min left");
    expect(playTone).not.toHaveBeenCalled();

    await passSeconds(5 * secondsInMinute);
    expect(onRunningTaskRequest).toHaveBeenCalledTimes(2);
    expect(playTone).toHaveBeenCalledTimes(TWO_BEEPS);
  });

  it("beeps anyway when the server doesn't answer", async () => {
    await openWithSecondsLeft(40);
    server.use(http.get(apiRoutes.tasks, () => HttpResponse.error()));

    await passSeconds(41);

    expect(playTone).toHaveBeenCalledTimes(TWO_BEEPS);
    expect(await findTimeLeft()).toHaveTextContent("0time's up");
  });
});

it("reminds the user to check the volume, only for a few seconds", async () => {
  await openWithSecondsLeft(600);
  expect(screen.getByText("Check your volume")).toBeVisible();

  await act(() => vi.advanceTimersByTimeAsync(NOTIFICATION_DURATION));

  expect(screen.queryByText("Check your volume")).not.toBeInTheDocument();
});
