import { HttpResponse, http } from "msw";
import { screen, waitFor, within } from "@/test/test-utils";

import { ROUTINE_ITEM_TYPE, type RoutineWithItems } from "../../types/routine";
import { apiRoutes } from "@/test/handlers/api-routes";
import { renderAppAt } from "@/test/utils/render-app-at";
import { routineByIdQueryOptions } from "../../api/queries";
import { routines } from "@/test/store/routines";
import { server } from "@/test/server";

vi.mock("@/libs/tanstack-devtools", () => ({
  TanStackDevtoolsWrapper: () => null,
}));

const [morning, workout] = routines;
const shower = routines.find(({ name }) => name === "Shower")!;
const morningWithOnlyShower: RoutineWithItems = {
  ...morning,
  routine_items: [
    {
      id: 900,
      type: ROUTINE_ITEM_TYPE.ROUTINE,
      item_name: shower.name,
      item_exp_seconds: 2100,
      category_name: null,
      category_color: null,
      position: 1,
    },
  ],
};

const asParent = ({ id, name }: RoutineWithItems) => ({ id, name });

const serveShower = (overrides: Partial<RoutineWithItems>) => {
  const served = { ...shower, ...overrides };
  server.use(
    http.get(apiRoutes.routine, ({ params }) =>
      Number(params.routineId) === shower.id
        ? HttpResponse.json(served)
        : HttpResponse.json(morningWithOnlyShower),
    ),
    http.patch(apiRoutes.routineHide, () => {
      served.hidden_at = "2026-12-25T00:00:00.000Z";
      return HttpResponse.json(served);
    }),
    http.delete(apiRoutes.routineItem, () => {
      served.parent_routines = [];
      return new HttpResponse(null, { status: 204 });
    }),
  );

  return served;
};

const openDeleteDialog = async (dialogName: string) => {
  const view = renderAppAt(`/routines/${shower.id}/edit`);
  await view.user.click(
    await screen.findByRole("link", { name: "Delete Routine" }),
  );
  const dialog = within(
    await screen.findByRole("dialog", { name: dialogName }),
  );

  return { ...view, dialog };
};

beforeEach(() => {
  vi.spyOn(window, "scrollTo").mockImplementation(() => {});
});

afterEach(() => vi.restoreAllMocks());

describe("RoutineInUseDialog", () => {
  it("names the routines that use it instead of offering to delete", async () => {
    serveShower({ parent_routines: [morning, workout].map(asParent) });

    const { dialog } = await openDeleteDialog("Shower is used in 2 routines");

    expect(dialog.getByRole("link", { name: "Morning" })).toBeVisible();
    expect(dialog.getByRole("link", { name: "Workout" })).toBeVisible();
    expect(dialog.queryByRole("button", { name: "Confirm" })).toBeNull();
  });

  it("hides the routine and stays on its page", async () => {
    serveShower({ parent_routines: [asParent(morning)] });
    const { dialog, router, user } = await openDeleteDialog(
      "Shower is used in another routine",
    );

    await user.click(dialog.getByRole("button", { name: "Hide Routine" }));

    expect(
      await screen.findByRole("button", { name: "Unhide Routine" }),
    ).toBeVisible();
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(router.state.location.pathname).toBe(`/routines/${shower.id}/edit`);
  });

  it("does not offer to hide a routine that is already hidden", async () => {
    serveShower({
      hidden_at: "2026-12-01T00:00:00.000Z",
      parent_routines: [asParent(morning)],
    });
    const { dialog, user } = await openDeleteDialog(
      "Shower is used in another routine",
    );

    expect(dialog.queryByRole("button", { name: "Hide Routine" })).toBeNull();
    await user.click(dialog.getByRole("button", { name: "Close" }));

    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  });

  it("offers to delete once the last routine using it lets it go", async () => {
    serveShower({ parent_routines: [asParent(morning)] });
    const { dialog, router, user } = await openDeleteDialog(
      "Shower is used in another routine",
    );

    await user.click(dialog.getByRole("link", { name: "Morning" }));
    await waitFor(() =>
      expect(screen.getByRole("textbox", { name: /Name/ })).toHaveValue(
        morning.name,
      ),
    );
    await user.click(
      screen.getByRole("button", { name: "Delete Routine Item" }),
    );
    await screen.findByText("No routine items found");
    const { queryClient } = router.options.context;
    const { queryKey } = routineByIdQueryOptions(shower.id);
    await waitFor(() =>
      expect(queryClient.getQueryData(queryKey)?.parent_routines).toEqual([]),
    );
    router.history.back();

    expect(await screen.findByRole("dialog")).toHaveAccessibleName(
      "Delete Routine",
    );
  });

  it("explains why when the server refuses to delete", async () => {
    const served = serveShower({ parent_routines: [] });
    server.use(
      http.delete(apiRoutes.routine, () => {
        served.parent_routines = [asParent(morning)];
        return HttpResponse.json({ base: ["In use"] }, { status: 422 });
      }),
    );
    const { dialog, user } = await openDeleteDialog("Delete Routine");

    await user.click(dialog.getByRole("button", { name: "Confirm" }));

    expect(
      await screen.findByRole("dialog", {
        name: "Shower is used in another routine",
      }),
    ).toBeVisible();
  });
});
