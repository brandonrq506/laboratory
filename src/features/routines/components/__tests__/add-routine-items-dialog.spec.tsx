import { HttpResponse, http } from "msw";
import { screen, waitFor, within } from "@/test/test-utils";

import { INSERT_MODE } from "@/features/tasks/types/task";
import { activities } from "@/test/store/activities";
import { apiRoutes } from "@/test/handlers/api-routes";
import { createDeferred } from "@/test/utils/create-deferred";
import { renderAppAt } from "@/test/utils/render-app-at";
import { routines } from "@/test/store/routines";
import { server } from "@/test/server";

vi.mock("@/libs/tanstack-devtools", () => ({
  TanStackDevtoolsWrapper: () => null,
}));

const [morning, workout] = routines;
const [angular, bathroom] = activities;
const EDIT_PATH = `/routines/${morning.id}/edit`;

const openAddRoutineItemsDialog = async () => {
  const added: unknown[] = [];
  server.use(
    http.post(apiRoutes.routineItems, async ({ request }) => {
      added.push(await request.json());
      return HttpResponse.json({}, { status: 201 });
    }),
  );
  const view = renderAppAt(EDIT_PATH);

  await view.user.click(await screen.findByRole("link", { name: "Add Items" }));
  const dialog = within(
    await screen.findByRole("dialog", { name: "Add to Morning" }),
  );
  await dialog.findByRole("option", { name: "Angular" });

  return { ...view, added, dialog };
};

beforeEach(() => {
  vi.spyOn(window, "scrollTo").mockImplementation(() => {});
});

afterEach(() => vi.restoreAllMocks());

describe("AddRoutineItemsDialog adding", () => {
  it("adds an activity to the bottom of the routine and stays open", async () => {
    const { added, dialog, user } = await openAddRoutineItemsDialog();

    await user.click(dialog.getByRole("option", { name: "Angular" }));

    expect(
      await dialog.findByRole("option", { name: "Saved Angular" }),
    ).toBeVisible();
    expect(added).toEqual([
      { activity_id: angular.id, insert_mode: INSERT_MODE.APPEND },
    ]);
  });

  it("adds an activity and a routine to the top when that is selected", async () => {
    const { added, dialog, user } = await openAddRoutineItemsDialog();

    await user.click(
      dialog.getByRole("button", { name: "New items go to the bottom" }),
    );
    await user.click(dialog.getByRole("option", { name: "Angular" }));
    await user.click(dialog.getByRole("option", { name: "Workout" }));

    await waitFor(() =>
      expect(added).toEqual([
        { activity_id: angular.id, insert_mode: INSERT_MODE.PREPEND },
        { nested_routine_id: workout.id, insert_mode: INSERT_MODE.PREPEND },
      ]),
    );
  });

  it("saves quick taps one at a time, in the order tapped", async () => {
    const { dialog, user } = await openAddRoutineItemsDialog();
    const firstResponse = createDeferred<void>();
    const requested: unknown[] = [];
    server.use(
      http.post(apiRoutes.routineItems, async ({ request }) => {
        requested.push(await request.json());
        await firstResponse.promise;
        return HttpResponse.json({}, { status: 201 });
      }),
    );

    await user.click(dialog.getByRole("option", { name: "Angular" }));
    await user.click(dialog.getByRole("option", { name: "Bathroom" }));

    await waitFor(() => expect(requested).toHaveLength(1));

    firstResponse.resolve();

    expect(
      await dialog.findByRole("option", { name: "Saved Bathroom" }),
    ).toBeVisible();
    expect(requested).toMatchObject([
      { activity_id: angular.id },
      { activity_id: bathroom.id },
    ]);
  });
});

describe("AddRoutineItemsDialog listing", () => {
  it("offers routines without items, but not the one being edited", async () => {
    const { dialog } = await openAddRoutineItemsDialog();

    expect(dialog.getByRole("option", { name: "Swimming" })).toBeVisible();
    expect(dialog.queryByRole("option", { name: "Morning" })).toBeNull();
  });

  it("offers only activities when no routine can be placed inside", async () => {
    server.use(
      http.get(apiRoutes.routineNestableCandidates, () =>
        HttpResponse.json([]),
      ),
    );
    const { dialog } = await openAddRoutineItemsDialog();

    expect(dialog.getAllByRole("option")).toHaveLength(activities.length);
  });

  it("shows only the activities and routines that match the search", async () => {
    const { dialog, user } = await openAddRoutineItemsDialog();

    await user.keyboard("work");

    expect(dialog.getByRole("option", { name: "Workout" })).toBeVisible();
    expect(dialog.queryByRole("option", { name: "Swimming" })).toBeNull();
    expect(dialog.queryByRole("option", { name: "Angular" })).toBeNull();
  });
});

describe("AddRoutineItemsDialog creating an activity", () => {
  it("adds the new activity to the routine and returns to the dialog", async () => {
    const yoga = { ...angular, id: 99, name: "Yoga", display_name: "Yoga" };
    const { added, dialog, router, user } = await openAddRoutineItemsDialog();
    server.use(
      http.post(apiRoutes.activities, () =>
        HttpResponse.json(yoga, { status: 201 }),
      ),
    );

    await user.keyboard("Yoga");
    await user.click(dialog.getByRole("option", { name: "Create 'Yoga'" }));
    await user.click(
      await screen.findByRole("button", { name: "Add Activity" }),
    );

    await waitFor(() =>
      expect(added).toEqual([
        { activity_id: yoga.id, insert_mode: INSERT_MODE.APPEND },
      ]),
    );
    expect(router.state.location.href).toBe(`${EDIT_PATH}/add`);
  });
});

describe("AddRoutineItemsDialog closing", () => {
  const expectOnlyEditRoutineOpen = async (
    router: ReturnType<typeof renderAppAt>["router"],
  ) => {
    await waitFor(() =>
      expect(
        screen.queryByRole("dialog", { name: "Add to Morning" }),
      ).toBeNull(),
    );
    expect(router.state.location.pathname).toBe(EDIT_PATH);
    expect(screen.getByRole("heading", { name: "Edit Routine" })).toBeVisible();
  };

  it("returns to Edit Routine with the browser's Back button", async () => {
    const { router } = await openAddRoutineItemsDialog();

    router.history.back();

    await expectOnlyEditRoutineOpen(router);
  });

  it("returns to Edit Routine with Escape", async () => {
    const { router, user } = await openAddRoutineItemsDialog();

    await user.keyboard("{Escape}");

    await expectOnlyEditRoutineOpen(router);
  });

  it("returns to Edit Routine when it was opened from its address", async () => {
    const { router, user } = renderAppAt(`${EDIT_PATH}/add`);

    await user.click(await screen.findByRole("button", { name: "Close" }));

    await expectOnlyEditRoutineOpen(router);
  });
});
