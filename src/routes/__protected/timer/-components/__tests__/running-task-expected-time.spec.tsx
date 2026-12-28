import {
  STUDY_START,
  getRow,
  minutesAfterStudyStart,
  openTasksPage,
  queryExpectedTimeOptions,
  queryPickedTime,
  shower,
  study,
  write,
} from "@/test/utils/open-tasks-page";
import { screen, waitFor } from "@/test/test-utils";

import { TASK_STATUS, type TaskAPI } from "@/features/tasks/types/task";
import { addMinutes } from "date-fns";
import { secondsInMinute } from "date-fns/constants";

vi.mock("@/libs/tanstack-devtools", () => ({
  TanStackDevtoolsWrapper: () => null,
}));

beforeEach(() => {
  vi.useFakeTimers({ now: addMinutes(STUDY_START, 5), toFake: ["Date"] });
  vi.spyOn(window, "scrollTo").mockImplementation(() => {});
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

const openRunningTask = async (
  name: string,
  changes: Partial<TaskAPI> = {},
) => {
  const page = await openTasksPage("/timer", ([running, ...waiting]) => [
    { ...running, ...changes } as TaskAPI,
    ...waiting,
  ]);
  await page.openForm(name);

  const switchTo = async (activityName: string) => {
    await page.user.clear(screen.getByRole("combobox"));
    await page.user.type(screen.getByRole("combobox"), activityName);
    await page.user.click(
      await screen.findByRole("option", { name: activityName }),
    );
  };

  return { ...page, switchTo };
};

describe("the expected time of the running task", () => {
  it("changes with Update Task, and moves the waiting tasks", async () => {
    const { pick, tasks, update } = await openRunningTask("Study");

    await pick(45);
    await update();

    await waitFor(() => expect(getRow("Study")).toHaveTextContent("45m"));
    expect(screen.getByRole("button", { name: "05:00" })).toBeVisible();
    expect(getRow("Work")).toHaveTextContent(minutesAfterStudyStart(45));
    await waitFor(() =>
      expect(tasks[0]).toMatchObject({
        expected_seconds: 45 * secondsInMinute,
        status: TASK_STATUS.IN_PROGRESS,
      }),
    );
  });

  it("starts at the usual duration of another activity", async () => {
    const { edits, switchTo, update } = await openRunningTask("Study");

    await switchTo("Write");

    expect(queryPickedTime()).toHaveTextContent("60");
    expect(screen.getByRole("button", { name: "90 minutes" })).toBeVisible();
    expect(screen.queryByRole("button", { name: "15 minutes" })).toBeNull();

    await update();

    await waitFor(() => expect(edits).toHaveLength(1));
    expect(edits[0]).toHaveProperty("activity_id", write.id);
    expect(edits[0]).not.toHaveProperty("expected_seconds");
    const [runningRow] = await screen.findAllByRole("link", { name: /^Write/ });
    expect(runningRow).toHaveTextContent("1h");
  });

  it("keeps the same time for another activity when it is picked again", async () => {
    const { edits, pick, switchTo, update } = await openRunningTask("Study");

    await switchTo("Write");
    await pick(study.exp_seconds / secondsInMinute);
    await update();

    await waitFor(() =>
      expect(edits).toEqual([
        expect.objectContaining({
          activity_id: write.id,
          expected_seconds: study.exp_seconds,
        }),
      ]),
    );
  });

  it("isn't asked for another activity that takes the same time every time", async () => {
    const { edits, pick, switchTo, update } = await openRunningTask("Study");

    await pick(45);
    await switchTo("Shower");
    expect(queryExpectedTimeOptions()).toBeNull();
    await update();

    await waitFor(() => expect(edits).toHaveLength(1));
    expect(edits[0]).toHaveProperty("activity_id", shower.id);
    expect(edits[0]).not.toHaveProperty("expected_seconds");
  });

  it("is asked when the task moves to an activity whose time changes", async () => {
    const { switchTo } = await openRunningTask("Yoga", {
      activity: { ...shower, id: 94, name: "Yoga" },
    });
    expect(queryExpectedTimeOptions()).toBeNull();

    await switchTo("Write");

    expect(queryPickedTime()).toHaveTextContent("60");
  });

  it("comes back with the task's own activity", async () => {
    const { edits, switchTo, update } = await openRunningTask("Study", {
      expected_seconds: 45 * secondsInMinute,
    });

    await switchTo("Write");
    await switchTo("Study");
    expect(queryPickedTime()).toHaveTextContent("45");
    await update();

    await waitFor(() => expect(edits).toHaveLength(1));
    expect(edits[0]).not.toHaveProperty("expected_seconds");
  });

  it("keeps the picked time when the same activity is chosen again", async () => {
    const { edits, pick, update, user } = await openRunningTask("Study");

    await pick(45);
    await user.type(screen.getByRole("combobox"), "{ArrowDown}");
    await user.click(await screen.findByRole("option", { name: "Study" }));
    expect(queryPickedTime()).toHaveTextContent("45");
    await update();

    await waitFor(() => expect(edits).toHaveLength(1));
    expect(edits[0]).toHaveProperty("expected_seconds", 45 * secondsInMinute);
  });
});
