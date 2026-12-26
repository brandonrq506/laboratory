import { HttpResponse, http } from "msw";
import { screen, waitFor } from "@/test/test-utils";

import { activities } from "@/test/store/activities";
import { apiRoutes } from "@/test/handlers/api-routes";
import { changingActivity } from "@/test/store/changing-activity";
import { getDurations } from "@/test/utils/get-durations";
import { renderAppAt } from "@/test/utils/render-app-at";
import { scheduledTasks } from "@/test/store/tasks";
import { server } from "@/test/server";

vi.mock("@/libs/tanstack-devtools", () => ({
  TanStackDevtoolsWrapper: () => null,
}));

const work = changingActivity;
const study = { ...work, id: 91, name: "Work Study" };

const openAddTasks = async () => {
  const added: unknown[] = [];
  server.use(
    http.get(apiRoutes.activities, () =>
      HttpResponse.json([activities[1], work, study]),
    ),
    http.get(apiRoutes.routines, () => HttpResponse.json([])),
    http.post(apiRoutes.tasks, async ({ request }) => {
      added.push(await request.json());
      return HttpResponse.json(scheduledTasks[0], { status: 201 });
    }),
  );
  const { user } = renderAppAt("/timer/add");
  await screen.findByRole("dialog");
  await screen.findByRole("option", { name: "Work" });

  return { added, user };
};

const getHighlighted = (name: string) =>
  getDurations(name).getByRole("button", { current: true });

const addedMinutes = (activityId: number, minutes?: number) => ({
  activity_id: activityId,
  insert_mode: "append",
  ...(minutes && { expected_seconds: minutes * 60 }),
});

beforeEach(() => {
  vi.spyOn(window, "scrollTo").mockImplementation(() => {});
});

afterEach(() => vi.restoreAllMocks());

describe("AddTasksDialog durations", () => {
  it("shows an activity's own durations, with the usual one highlighted", async () => {
    await openAddTasks();

    expect(
      getDurations("Work")
        .getAllByRole("button")
        .map(({ textContent }) => textContent),
    ).toEqual(["15", "30", "45", "60"]);
    expect(getHighlighted("Work")).toHaveTextContent("30");
  });

  it("shows no durations for an activity that takes the same time", async () => {
    await openAddTasks();

    expect(screen.getByRole("option", { name: "Bathroom" })).toBeVisible();
    expect(
      screen.queryByRole("group", { name: "Bathroom durations" }),
    ).toBeNull();
  });

  it("adds a task with the tapped duration", async () => {
    const { added, user } = await openAddTasks();

    await user.click(
      getDurations("Work").getByRole("button", { name: "45 minutes" }),
    );

    expect(
      await screen.findByRole("option", { name: "Saved Work" }),
    ).toBeVisible();
    expect(added).toEqual([addedMinutes(work.id, 45)]);
  });

  it("adds a task with the usual duration when its name is tapped", async () => {
    const { added, user } = await openAddTasks();

    await user.click(screen.getByRole("option", { name: "Work" }));

    await waitFor(() => expect(added).toEqual([addedMinutes(work.id)]));
  });
});

describe("AddTasksDialog durations with the keyboard", () => {
  it("adds the usual duration with Enter", async () => {
    const { added, user } = await openAddTasks();

    await user.keyboard("work{Enter}");

    await waitFor(() => expect(added).toEqual([addedMinutes(work.id)]));
  });

  it.each([
    ["{ArrowRight}", 45],
    ["{ArrowRight}{ArrowRight}{ArrowRight}{ArrowRight}", 60],
    ["{ArrowLeft}{ArrowLeft}", 15],
    ["{ArrowRight}{ArrowLeft}", 30],
  ])("moves with %s and adds with Enter", async (arrows, minutes) => {
    const { added, user } = await openAddTasks();

    await user.keyboard(`work${arrows}`);

    expect(getHighlighted("Work")).toHaveTextContent(String(minutes));
    expect(getHighlighted("Work Study")).toHaveTextContent("30");

    await user.keyboard("{Enter}");

    await waitFor(() =>
      expect(added).toEqual([addedMinutes(work.id, minutes)]),
    );
  });

  it("starts from the usual duration again on another activity", async () => {
    const { added, user } = await openAddTasks();

    await user.keyboard("work{ArrowRight}{ArrowDown}");

    expect(getHighlighted("Work")).toHaveTextContent("30");

    await user.keyboard("{Enter}");

    await waitFor(() => expect(added).toEqual([addedMinutes(study.id)]));
  });

  it("moves the text cursor on an activity that takes the same time", async () => {
    const { user } = await openAddTasks();

    await user.keyboard("bth{ArrowLeft}{ArrowLeft}a");

    expect(screen.getByRole("combobox", { name: "Search" })).toHaveValue(
      "bath",
    );
  });

  it("adds the usual duration when the name is tapped after using the arrows", async () => {
    const { added, user } = await openAddTasks();

    await user.keyboard("work{ArrowRight}");
    await user.click(screen.getByRole("option", { name: "Work" }));

    await waitFor(() => expect(added).toEqual([addedMinutes(work.id)]));
  });

  it.each([
    [
      "the name",
      () => screen.getByRole("option", { name: "Work" }),
      addedMinutes(work.id),
    ],
    [
      "another duration",
      () => getDurations("Work").getByRole("button", { name: "15 minutes" }),
      addedMinutes(work.id, 15),
    ],
  ])(
    "forgets the duration picked with the arrows after tapping %s",
    async (_, getTapped, tapped) => {
      const { added, user } = await openAddTasks();

      await user.keyboard("work{ArrowRight}");
      await user.click(getTapped());
      await screen.findByRole("option", { name: "Saved Work" });

      expect(getHighlighted("Work")).toHaveTextContent("30");

      await user.keyboard("{Enter}");

      await waitFor(() =>
        expect(added).toEqual([tapped, addedMinutes(work.id)]),
      );
    },
  );
});
