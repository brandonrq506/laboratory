import { HttpResponse, http } from "msw";
import { render, screen, waitFor } from "@/test/test-utils";
import userEvent from "@testing-library/user-event";

import { IdleTimer } from "../idle-timer";
import { activities } from "@/test/store/activities";
import { apiRoutes } from "@/test/handlers/api-routes";
import { changingActivity } from "@/test/store/changing-activity";
import { getDurations } from "@/test/utils/get-durations";
import { inProgressTasks } from "@/test/store/tasks";
import { minutesToSeconds } from "@/utils/duration";
import { server } from "@/test/server";

const work = changingActivity;
const study = { ...work, id: 91, name: "Work Study" };
const bathroom = activities[1];

const getSearch = () => screen.getByRole("combobox", { name: "Activities" });

const openIdleTimer = () => {
  const started: unknown[] = [];
  server.use(
    http.get(apiRoutes.activities, () =>
      HttpResponse.json([bathroom, work, study]),
    ),
    http.post(apiRoutes.taskCreateAndStart, async ({ request }) => {
      started.push(await request.json());
      return HttpResponse.json(inProgressTasks[0], { status: 201 });
    }),
  );
  const user = userEvent.setup();
  render(<IdleTimer />);

  const search = async (text: string) => {
    await user.type(getSearch(), text);
    await screen.findByRole("listbox");
  };

  return { search, started, user };
};

const getStartButton = () =>
  screen.getByRole("button", { name: "Start Button" });

const getHighlighted = (name: string) =>
  getDurations(name).getByRole("button", { current: true });

const startedWith = (activityId: number, minutes: number) =>
  expect.objectContaining({
    activity_id: activityId,
    expected_seconds: minutesToSeconds(minutes),
  });

describe("IdleTimer durations", () => {
  it("shows an activity's own durations, with the usual one highlighted", async () => {
    const { search } = openIdleTimer();

    await search("work");

    expect(
      getDurations("Work")
        .getAllByRole("button")
        .map(({ textContent }) => textContent),
    ).toEqual(["15", "30", "45", "60"]);
    expect(getHighlighted("Work")).toHaveTextContent("30");
  });

  it("asks for no duration when the activity takes the same time", async () => {
    const { search, started, user } = openIdleTimer();

    await search("bath");
    expect(
      screen.queryByRole("group", { name: "Bathroom durations" }),
    ).toBeNull();

    await user.keyboard("{Enter}{Enter}");

    await waitFor(() => expect(started).toHaveLength(1));
    expect(started[0]).toHaveProperty("activity_id", bathroom.id);
    expect(started[0]).not.toHaveProperty("expected_seconds");
    expect(getSearch()).not.toHaveAccessibleDescription();
  });

  it("picks the clicked duration and waits for Start", async () => {
    const { search, started, user } = openIdleTimer();

    await search("work");
    await user.click(
      getDurations("Work").getByRole("button", { name: "45 minutes" }),
    );

    expect(screen.queryByRole("listbox")).toBeNull();
    expect(getSearch()).toHaveValue("Work");
    expect(getSearch()).toHaveAccessibleDescription("45m");
    expect(getStartButton()).toHaveFocus();
    expect(started).toEqual([]);

    await user.keyboard("{Enter}");

    await waitFor(() => expect(started).toEqual([startedWith(work.id, 45)]));
  });

  it("picks the highlighted duration when the name is clicked", async () => {
    const { search, started, user } = openIdleTimer();

    await search("work{ArrowRight}");
    await user.click(screen.getByRole("option", { name: "Work" }));

    expect(getSearch()).toHaveAccessibleDescription("45m");
    expect(started).toEqual([]);

    await user.click(getStartButton());

    await waitFor(() => expect(started).toEqual([startedWith(work.id, 45)]));
  });

  it("picks nothing when the user clicks outside", async () => {
    const { search, user } = openIdleTimer();

    await search("work{ArrowRight}");
    await user.click(document.body);

    expect(screen.queryByRole("listbox")).toBeNull();
    expect(getSearch()).toHaveValue("");
    expect(getSearch()).not.toHaveAccessibleDescription();
  });

  it("doesn't offer durations to click while offline", async () => {
    vi.spyOn(navigator, "onLine", "get").mockReturnValue(false);
    const { search } = openIdleTimer();

    await search("work");

    expect(
      getDurations("Work").getByRole("button", { name: "45 minutes" }),
    ).toBeDisabled();
  });
});

describe("IdleTimer durations with the keyboard", () => {
  it.each([
    ["", "{Enter}", 30],
    ["{ArrowRight}", "{Enter}", 45],
    ["{ArrowRight}", "{Tab}", 45],
    ["{ArrowLeft}{ArrowLeft}", "{Enter}", 15],
  ])(
    "moves with '%s', picks with %s and starts with Enter",
    async (arrows, pickingKey, minutes) => {
      const { search, started, user } = openIdleTimer();

      await search(`work${arrows}`);
      expect(getHighlighted("Work")).toHaveTextContent(String(minutes));

      await user.keyboard(pickingKey);
      expect(screen.queryByRole("listbox")).toBeNull();
      expect(started).toEqual([]);

      await user.keyboard("{Enter}");

      await waitFor(() =>
        expect(started).toEqual([startedWith(work.id, minutes)]),
      );
    },
  );

  it("starts from the usual duration again on another activity", async () => {
    const { search, started, user } = openIdleTimer();

    await search("work{ArrowRight}{ArrowDown}");
    expect(getHighlighted("Work")).toHaveTextContent("30");

    await user.keyboard("{Enter}{Enter}");

    await waitFor(() => expect(started).toEqual([startedWith(study.id, 30)]));
  });

  it("continues from the picked duration when the list opens again", async () => {
    const { search, user } = openIdleTimer();

    await search("work{ArrowRight}");
    await user.keyboard("{Enter}{ArrowDown}");
    expect(getHighlighted("Work")).toHaveTextContent("45");

    await user.keyboard("{ArrowRight}{Enter}");

    expect(getSearch()).toHaveAccessibleDescription("1h");
  });

  it("forgets a highlighted duration that wasn't picked", async () => {
    const { search, user } = openIdleTimer();

    await search("work");
    await user.keyboard("{Enter}{ArrowDown}{ArrowRight}");
    expect(getHighlighted("Work")).toHaveTextContent("45");

    await user.click(document.body);
    expect(getSearch()).toHaveAccessibleDescription("30m");

    await user.click(getSearch());
    await user.keyboard("{ArrowDown}");
    expect(getHighlighted("Work")).toHaveTextContent("30");
  });
});
