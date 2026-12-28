/* eslint-disable max-lines */
import { HttpResponse, http } from "msw";
import { fireEvent, screen, waitFor, within } from "@/test/test-utils";

import { INSERT_MODE } from "../../types/task";
import { activities } from "@/test/store/activities";
import { apiRoutes } from "@/test/handlers/api-routes";
import { createDeferred } from "@/test/utils/create-deferred";
import { localDateToUtc } from "@/utils/date-conversion";
import { renderAppAt } from "@/test/utils/render-app-at";
import { routines } from "@/test/store/routines";
import { scheduledTasks } from "@/test/store/tasks";
import { server } from "@/test/server";

vi.mock("@/libs/tanstack-devtools", () => ({
  TanStackDevtoolsWrapper: () => null,
}));

const FUTURE_DATE = "2030-01-15";
const [angular, bathroom] = activities;

type RequestBody = Record<string, unknown>;

const fakeAddRequests = () => {
  const added: RequestBody[] = [];
  const applied: RequestBody[] = [];

  server.use(
    http.post(apiRoutes.tasks, async ({ request }) => {
      added.push((await request.json()) as RequestBody);
      return HttpResponse.json(scheduledTasks[0], { status: 201 });
    }),
    http.post(apiRoutes.routineApply, async ({ request }) => {
      applied.push((await request.json()) as RequestBody);
      return HttpResponse.json(routines[0], { status: 201 });
    }),
  );

  return { added, applied };
};

const openAddTasksDialog = async (url = "/timer") => {
  const requests = fakeAddRequests();
  const view = renderAppAt(url);

  await view.user.click(await screen.findByRole("link", { name: "Add Tasks" }));
  const dialog = within(await screen.findByRole("dialog"));
  await dialog.findByRole("option", { name: "Angular" });

  return { ...view, ...requests, dialog };
};

const setOnline = (isOnline: boolean) => {
  vi.spyOn(navigator, "onLine", "get").mockReturnValue(isOnline);
  fireEvent(window, new Event(isOnline ? "online" : "offline"));
};

beforeEach(() => {
  vi.spyOn(window, "scrollTo").mockImplementation(() => {});
});

afterEach(() => vi.restoreAllMocks());

describe("AddTasksDialog adding", () => {
  it("adds to today from the Timer page and stays open", async () => {
    const { added, dialog, user } = await openAddTasksDialog();

    expect(dialog.getByPlaceholderText("Add to today…")).toBeVisible();

    await user.click(dialog.getByRole("option", { name: "Angular" }));

    expect(
      await dialog.findByRole("option", { name: "Saved Angular" }),
    ).toBeVisible();
    expect(added).toEqual([
      { activity_id: angular.id, insert_mode: INSERT_MODE.APPEND },
    ]);
  });

  it("adds to the selected date from the Scheduled page", async () => {
    const { added, dialog, user } = await openAddTasksDialog(
      `/scheduled?date=${FUTURE_DATE}`,
    );

    expect(dialog.getByPlaceholderText("Add to Tue, Jan 15…")).toBeVisible();

    await user.click(dialog.getByRole("option", { name: "Angular" }));

    await waitFor(() =>
      expect(added).toEqual([
        {
          activity_id: angular.id,
          insert_mode: INSERT_MODE.APPEND,
          scheduled_at: localDateToUtc(FUTURE_DATE),
        },
      ]),
    );
  });

  it("adds an activity and a routine to the top when that is selected", async () => {
    const { added, applied, dialog, user } = await openAddTasksDialog();

    await user.click(
      dialog.getByRole("button", { name: "New tasks go to the bottom" }),
    );
    await user.click(dialog.getByRole("option", { name: "Angular" }));
    await user.click(dialog.getByRole("option", { name: "Morning" }));

    await waitFor(() =>
      expect(applied).toEqual([{ insert_mode: INSERT_MODE.PREPEND }]),
    );
    expect(added).toMatchObject([{ insert_mode: INSERT_MODE.PREPEND }]);
  });

  it("adds to the bottom again when that is selected back", async () => {
    const { added, dialog, user } = await openAddTasksDialog();

    await user.click(
      dialog.getByRole("button", { name: "New tasks go to the bottom" }),
    );
    await user.click(
      dialog.getByRole("button", { name: "New tasks go to the top" }),
    );
    await user.click(dialog.getByRole("option", { name: "Angular" }));

    await waitFor(() =>
      expect(added).toMatchObject([{ insert_mode: INSERT_MODE.APPEND }]),
    );
  });

  it("keeps the cursor in the search when switching to the top", async () => {
    const { added, dialog, user } = await openAddTasksDialog();

    await user.keyboard("bath");
    await user.click(
      dialog.getByRole("button", { name: "New tasks go to the bottom" }),
    );
    await user.keyboard("room{Enter}");

    await waitFor(() =>
      expect(added).toMatchObject([
        { activity_id: bathroom.id, insert_mode: INSERT_MODE.PREPEND },
      ]),
    );
  });

  it("saves quick taps one at a time, ignoring a second tap on the same row", async () => {
    const { dialog, user } = await openAddTasksDialog();
    const firstResponse = createDeferred<void>();
    const requested: unknown[] = [];
    server.use(
      http.post(apiRoutes.tasks, async ({ request }) => {
        const { activity_id } = (await request.json()) as RequestBody;
        requested.push(activity_id);
        await firstResponse.promise;
        return HttpResponse.json(scheduledTasks[0], { status: 201 });
      }),
    );
    const angularRow = dialog.getByRole("option", { name: "Angular" });

    await user.dblClick(angularRow);
    await user.click(dialog.getByRole("option", { name: "Bathroom" }));

    expect(angularRow).toHaveAttribute("aria-disabled", "true");
    await waitFor(() => expect(requested).toEqual([angular.id]));

    firstResponse.resolve();

    expect(
      await dialog.findByRole("option", { name: "Saved Bathroom" }),
    ).toBeVisible();
    expect(requested).toEqual([angular.id, bathroom.id]);
  });

  it("offers only routines that have items", async () => {
    const { dialog } = await openAddTasksDialog();

    expect(dialog.getByRole("option", { name: "Workout" })).toBeVisible();
    expect(dialog.queryByRole("option", { name: "Swimming" })).toBeNull();
  });
});

describe("AddTasksDialog searching", () => {
  it("shows only matching names and keeps the search after adding", async () => {
    const { added, dialog, user } = await openAddTasksDialog();
    const search = dialog.getByRole("combobox", { name: "Search" });

    await user.type(search, "br");

    expect(dialog.getByRole("option", { name: "Breakfast" })).toBeVisible();
    expect(dialog.getByRole("option", { name: "Brush Teeth" })).toBeVisible();
    expect(dialog.queryByRole("option", { name: "Angular" })).toBeNull();

    await user.click(dialog.getByRole("option", { name: "Breakfast" }));

    await waitFor(() => expect(added).toHaveLength(1));
    expect(search).toHaveValue("br");
  });

  it("keeps the search text when the search loses focus", async () => {
    const { dialog, user } = await openAddTasksDialog();
    const search = dialog.getByRole("combobox", { name: "Search" });

    await user.type(search, "br");
    fireEvent.blur(search);

    expect(search).toHaveValue("br");
  });

  it("focuses the search on a computer, where Enter adds the first result", async () => {
    const { added, dialog, user } = await openAddTasksDialog();

    expect(dialog.getByRole("combobox", { name: "Search" })).toHaveFocus();

    await user.keyboard("{Enter}");
    await user.keyboard("bathr{Enter}");
    await user.keyboard("angu{Enter}");

    await waitFor(() =>
      expect(added.map(({ activity_id }) => activity_id)).toEqual([
        bathroom.id,
        angular.id,
      ]),
    );
  });
});

describe("AddTasksDialog when something goes wrong", () => {
  it("says so on the row, where another tap adds it", async () => {
    const { added, dialog, user } = await openAddTasksDialog();
    server.use(
      http.post(apiRoutes.tasks, () => HttpResponse.json({}, { status: 500 }), {
        once: true,
      }),
    );

    await user.click(dialog.getByRole("option", { name: "Angular" }));
    await user.click(
      await dialog.findByRole("option", { name: "Not saved Angular" }),
    );

    expect(
      await dialog.findByRole("option", { name: "Saved Angular" }),
    ).toBeVisible();
    expect(added).toHaveLength(1);
  });

  it("disables the rows while offline", async () => {
    const { dialog } = await openAddTasksDialog();

    setOnline(false);

    expect(dialog.getByText("No Network")).toBeInTheDocument();
    expect(dialog.getByRole("option", { name: "Angular" })).toHaveAttribute(
      "aria-disabled",
      "true",
    );

    setOnline(true);

    expect(dialog.queryByText("No Network")).toBeNull();
    expect(dialog.getByRole("option", { name: "Angular" })).not.toHaveAttribute(
      "aria-disabled",
    );
  });
});

describe("AddTasksDialog creating an activity", () => {
  const yoga = { ...angular, id: 99, name: "Yoga" };

  const openForm = async () => {
    const view = await openAddTasksDialog();
    server.use(
      http.post(apiRoutes.activities, () =>
        HttpResponse.json(yoga, { status: 201 }),
      ),
    );

    await view.user.type(view.dialog.getByRole("combobox"), "Yoga");
    await view.user.click(
      view.dialog.getByRole("option", { name: "Create 'Yoga'" }),
    );
    const nameField = await screen.findByRole("textbox", { name: /^Name/ });

    return { ...view, nameField };
  };

  it("adds the new activity as a task and returns to the dialog", async () => {
    const { added, nameField, router, user } = await openForm();

    expect(nameField).toHaveValue("Yoga");

    await user.click(screen.getByRole("button", { name: "Add Activity" }));

    expect(await screen.findByText("Saved")).toBeInTheDocument();
    expect(added).toMatchObject([{ activity_id: yoga.id }]);
    expect(router.state.location.pathname).toBe("/timer/add");
  });

  it("adds the new activity to the top when that is selected", async () => {
    const { added, router, user } = await openForm();

    router.history.back();
    await user.click(
      await screen.findByRole("button", { name: "New tasks go to the bottom" }),
    );
    await user.click(screen.getByRole("option", { name: "Create 'Yoga'" }));
    await user.click(
      await screen.findByRole("button", { name: "Add Activity" }),
    );

    await waitFor(() =>
      expect(added).toMatchObject([
        { activity_id: yoga.id, insert_mode: INSERT_MODE.PREPEND },
      ]),
    );
  });

  it("returns to the dialog without adding anything when left", async () => {
    const { added, router } = await openForm();

    router.history.back();

    expect(await screen.findByRole("combobox", { name: "Search" })).toHaveValue(
      "Yoga",
    );
    expect(added).toEqual([]);
  });

  it("returns to the same search with ✕, with nothing saved", async () => {
    const { added, router, user } = await openForm();

    await user.click(screen.getByRole("button", { name: "Close" }));

    expect(await screen.findByRole("combobox", { name: "Search" })).toHaveValue(
      "Yoga",
    );
    expect(added).toEqual([]);
    expect(router.state.location.pathname).toBe("/timer/add");
  });

  it("returns to the same search with Escape", async () => {
    const { router, user } = await openForm();

    await user.keyboard("{Escape}");

    expect(await screen.findByRole("combobox", { name: "Search" })).toHaveValue(
      "Yoga",
    );
    expect(router.state.location.pathname).toBe("/timer/add");
  });

  it("still closes with Escape after leaving the form", async () => {
    const { router, user } = await openForm();

    router.history.back();
    await screen.findByRole("combobox", { name: "Search" });
    await user.keyboard("{Escape}");

    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(router.state.location.pathname).toBe("/timer");
  });

  it("adds the first result with Enter when a new search follows the form", async () => {
    const { added, router, user } = await openForm();

    router.history.back();
    const search = await screen.findByRole("combobox", { name: "Search" });
    await user.type(search, "bathr{Enter}", {
      initialSelectionStart: 0,
      initialSelectionEnd: "Yoga".length,
    });

    await waitFor(() =>
      expect(added).toMatchObject([{ activity_id: bathroom.id }]),
    );
  });

  it("adds nothing when left while the activity is still being saved", async () => {
    const { added, router, user } = await openForm();
    const response = createDeferred<void>();
    const savedActivities = [...activities];
    server.use(
      http.get(apiRoutes.activities, () => HttpResponse.json(savedActivities)),
      http.post(apiRoutes.activities, async () => {
        await response.promise;
        savedActivities.push(yoga);
        return HttpResponse.json(yoga, { status: 201 });
      }),
    );

    await user.click(screen.getByRole("button", { name: "Add Activity" }));
    router.history.back();
    response.resolve();

    expect(await screen.findByRole("option", { name: "Yoga" })).toBeVisible();
    expect(added).toEqual([]);
    expect(router.state.location.pathname).toBe("/timer/add");
  });

  it("is offered beside partial matches but not for a name that exists", async () => {
    const { dialog, user } = await openAddTasksDialog();
    const search = dialog.getByRole("combobox", { name: "Search" });

    await user.type(search, "Bath");

    expect(dialog.getByRole("option", { name: "Bathroom" })).toBeVisible();
    expect(dialog.getByRole("option", { name: "Create 'Bath'" })).toBeVisible();

    await user.type(search, "room");

    expect(dialog.queryByRole("option", { name: /^Create/ })).toBeNull();
  });

  it("is offered to a user who has no activities", async () => {
    fakeAddRequests();
    server.use(
      http.get(apiRoutes.activities, () => HttpResponse.json([])),
      http.get(apiRoutes.routines, () => HttpResponse.json([])),
    );
    const { user } = renderAppAt("/timer/add");

    await user.click(
      await screen.findByRole("option", { name: "Create Activity" }),
    );

    expect(await screen.findByRole("textbox", { name: /^Name/ })).toHaveValue(
      "",
    );
  });
});

describe("AddTasksDialog closing", () => {
  const expectClosedOn = async (
    router: ReturnType<typeof renderAppAt>["router"],
    pathname: string,
  ) => {
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(router.state.location.pathname).toBe(pathname);
  };

  it("closes with ✕", async () => {
    const { dialog, router, user } = await openAddTasksDialog();

    await user.click(dialog.getByRole("button", { name: "Close" }));

    await expectClosedOn(router, "/timer");
  });

  it("closes with Escape", async () => {
    const { router, user } = await openAddTasksDialog();

    await user.keyboard("{Escape}");

    await expectClosedOn(router, "/timer");
  });

  it("closes with the browser's Back button and stays on the page", async () => {
    const { router } = await openAddTasksDialog(
      `/scheduled?date=${FUTURE_DATE}`,
    );

    router.history.back();

    await expectClosedOn(router, "/scheduled");
  });
});

describe("AddTasksDialog accessibility", () => {
  it("focuses the search when the magnifying glass is tapped", async () => {
    const { dialog, user } = await openAddTasksDialog();
    const search = dialog.getByRole("combobox", { name: "Search" });
    const magnifyingGlass = search.previousElementSibling!;

    search.blur();
    await user.click(magnifyingGlass);

    expect(search).toHaveFocus();
  });
});
