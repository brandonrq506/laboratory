import { render, screen } from "@/test/test-utils";
import userEvent from "@testing-library/user-event";

import { RunningTimerButton } from "../running-timer-button";
import { inProgressTasks } from "@/test/store/tasks";

const useOnlineStatusMock = vi.fn();
const mutateSpy = vi.fn();
const useCompleteTaskMock = vi.fn();

vi.mock("@/hooks", () => ({
  useOnlineStatus: () => useOnlineStatusMock(),
}));

vi.mock("@/features/tasks/api/tanstack/use-complete-task", () => ({
  useCompleteTask: () => useCompleteTaskMock(),
}));

const task = inProgressTasks[0];

describe("RunningTimerButton", () => {
  beforeEach(() => {
    mutateSpy.mockReset();
    useOnlineStatusMock.mockReset();
    useCompleteTaskMock.mockReset();

    // Default happy path values
    useOnlineStatusMock.mockReturnValue(true);
    useCompleteTaskMock.mockReturnValue({ mutate: mutateSpy, isError: false });
  });

  it("sends only which task to finish and when", async () => {
    const user = userEvent.setup();
    const btnText = "Stop button";

    render(<RunningTimerButton task={task} />);

    const btn = screen.getByRole("button", { name: btnText });
    await user.click(btn);

    expect(mutateSpy).toHaveBeenCalledTimes(1);
    expect(mutateSpy).toHaveBeenCalledWith({
      taskId: task.id,
      timestamp: expect.any(String),
    });
  });

  it("renders retry state when isError", () => {
    useCompleteTaskMock.mockReturnValue({ mutate: mutateSpy, isError: true });
    const btnText = "Retry button";

    render(<RunningTimerButton task={task} />);

    expect(screen.getByRole("button", { name: btnText })).toBeInTheDocument();
  });

  it("shows offline icon when offline", () => {
    useOnlineStatusMock.mockReturnValue(false);
    const btnText = "No Network button";

    render(<RunningTimerButton task={task} />);

    expect(screen.getByRole("button", { name: btnText })).toBeInTheDocument();
  });
});
