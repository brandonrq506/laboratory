import {
  type CompletedTaskAPI,
  TASK_STATUS,
  type TaskAPI,
} from "@/features/tasks/types/task";
import {
  STUDY_START,
  holdSaveThenFail,
  openTasksPage,
  queryExpectedTimeOptions,
  queryPickedTime,
  shower,
  write,
} from "@/test/utils/open-tasks-page";
import { addMinutes, parseISO } from "date-fns";
import { screen, waitFor } from "@/test/test-utils";

import { secondsInMinute } from "date-fns/constants";

const TODAY = "2030-01-15";
const WORK_MINUTES = 60;
const SHOWER_MINUTES = 40;
const WORK_START = parseISO(STUDY_START);
const WORK_END = addMinutes(WORK_START, WORK_MINUTES);

beforeEach(() => {
  vi.useFakeTimers({
    now: addMinutes(WORK_END, SHOWER_MINUTES),
    toFake: ["Date"],
  });
});

const completeTask = (
  task: TaskAPI,
  { minutesTaken, start }: { minutesTaken: number; start: Date },
): CompletedTaskAPI => ({
  ...task,
  end_time: addMinutes(start, minutesTaken).toISOString(),
  position: null,
  start_time: start.toISOString(),
  status: TASK_STATUS.COMPLETED,
});

const openCompletedTasks = (url = "/timer") =>
  openTasksPage(url, ([, work, , shower]) => [
    completeTask(work, { minutesTaken: WORK_MINUTES, start: WORK_START }),
    completeTask(shower, { minutesTaken: SHOWER_MINUTES, start: WORK_END }),
  ]);

const expectLateMinutes = ({ day, work }: { day: number; work: number }) => {
  expect(screen.getByText(`${work} minutes late`)).toBeInTheDocument();
  expect(screen.getByText(`${day} minutes late`)).toBeInTheDocument();
};

describe("the expected time of a completed task", () => {
  it.each(["/timer", `/history?date=${TODAY}`])(
    "changes the result of the task and of the day on %s",
    async (url) => {
      const { edits, openForm, pick, update } = await openCompletedTasks(url);
      expectLateMinutes({ day: 40, work: 30 });

      await openForm("Work");
      expect(queryPickedTime()).toHaveTextContent("30");
      await pick(45);
      expect(edits).toEqual([]);
      await update();

      await waitFor(() => expectLateMinutes({ day: 25, work: 15 }));
      await waitFor(() =>
        expect(edits).toEqual([
          expect.objectContaining({ expected_seconds: 45 * secondsInMinute }),
        ]),
      );
    },
  );

  it("isn't sent when only the note changes", async () => {
    const { edits, openForm, update, user } = await openCompletedTasks();

    await openForm("Work");
    await user.type(screen.getByLabelText("Notes"), "Finished the report");
    await update();

    await waitFor(() => expect(edits).toHaveLength(1));
    expect(edits[0]).not.toHaveProperty("expected_seconds");
    expectLateMinutes({ day: 40, work: 30 });
  });

  it("isn't asked when the activity takes the same time every time", async () => {
    const { openForm } = await openCompletedTasks();

    await openForm("Shower");

    expect(queryExpectedTimeOptions()).toBeNull();
  });

  it("starts at the usual duration of another activity", async () => {
    const { edits, openForm, switchActivity, update } =
      await openCompletedTasks();

    await openForm("Work");
    await switchActivity("Write");
    expect(queryPickedTime()).toHaveTextContent("60");
    await update();

    expect(await screen.findByText("On time")).toBeInTheDocument();
    expect(edits).toEqual([expect.objectContaining({ activity_id: write.id })]);
    expect(edits[0]).not.toHaveProperty("expected_seconds");
  });

  it("keeps the same time for another activity when it is picked again", async () => {
    const { edits, openForm, pick, switchActivity, update } =
      await openCompletedTasks();

    await openForm("Work");
    await switchActivity("Write");
    await pick(30);
    await update();

    await waitFor(() =>
      expect(edits).toEqual([
        expect.objectContaining({
          activity_id: write.id,
          expected_seconds: 30 * secondsInMinute,
        }),
      ]),
    );
  });

  it("isn't asked for another activity that takes the same time every time", async () => {
    const { edits, openForm, pick, switchActivity, update } =
      await openCompletedTasks();

    await openForm("Work");
    await pick(45);
    await switchActivity("Shower");
    expect(queryExpectedTimeOptions()).toBeNull();
    await update();

    await waitFor(() => expect(edits).toHaveLength(1));
    expect(edits[0]).toHaveProperty("activity_id", shower.id);
    expect(edits[0]).not.toHaveProperty("expected_seconds");
  });

  it("comes back with the task's own activity", async () => {
    const { edits, openForm, switchActivity, update } =
      await openCompletedTasks();

    await openForm("Work");
    await switchActivity("Write");
    await switchActivity("Work");
    expect(queryPickedTime()).toHaveTextContent("30");
    await update();

    await waitFor(() => expect(edits).toHaveLength(1));
    expect(edits[0]).not.toHaveProperty("expected_seconds");
  });

  it("goes back to the previous one when it can't be saved", async () => {
    const { openForm, pick, update } = await openCompletedTasks();
    const { failSave } = holdSaveThenFail();

    await openForm("Work");
    await pick(45);
    await update();
    await waitFor(() => expectLateMinutes({ day: 25, work: 15 }));
    failSave();

    await waitFor(() => expectLateMinutes({ day: 40, work: 30 }));
  });
});
