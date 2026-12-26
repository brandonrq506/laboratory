import { HttpResponse, http } from "msw";
import { screen, waitFor } from "@/test/test-utils";

import { apiRoutes } from "@/test/handlers/api-routes";
import { createDeferred } from "@/test/utils/create-deferred";
import { renderAppAt } from "@/test/utils/render-app-at";
import { routines } from "@/test/store/routines";
import { server } from "@/test/server";

vi.mock("@/libs/tanstack-devtools", () => ({
  TanStackDevtoolsWrapper: () => null,
}));

const hiddenRoutine = routines.find(({ hidden_at }) => hidden_at !== null)!;

const openHiddenRoutine = async () => {
  const view = renderAppAt("/routines");

  await view.user.click(
    await screen.findByRole("button", { name: "Show Hidden" }),
  );
  await view.user.click(
    await screen.findByRole("link", { name: new RegExp("Old Routine") }),
  );
  await screen.findByRole("heading", { name: "Edit Routine" });

  return view;
};

beforeEach(() => {
  vi.spyOn(window, "scrollTo").mockImplementation(() => {});
});

afterEach(() => vi.restoreAllMocks());

describe("Edit Routine page", () => {
  it("opens as a page of its own, not over the Routines page", async () => {
    await openHiddenRoutine();

    expect(screen.queryByRole("dialog")).toBeNull();
    expect(
      screen.queryByRole("heading", { name: "Hidden Routines" }),
    ).toBeNull();
    expect(screen.getByRole("textbox", { name: /Name/ })).toHaveValue(
      hiddenRoutine.name,
    );
  });

  it("returns to the hidden routines when one of them was opened", async () => {
    const { user } = await openHiddenRoutine();

    await user.click(screen.getByRole("button", { name: "Routines" }));

    expect(
      await screen.findByRole("heading", { name: "Hidden Routines" }),
    ).toBeVisible();
  });

  it("asks before deleting, and stays on the page when cancelled", async () => {
    const { router, user } = await openHiddenRoutine();

    await user.click(screen.getByRole("link", { name: "Delete Routine" }));
    await screen.findByRole("dialog", { name: "Delete Routine" });
    await user.click(screen.getByRole("button", { name: "Cancel" }));

    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(router.state.location.pathname).toBe(
      `/routines/${hiddenRoutine.id}/edit`,
    );
  });

  it("never lists a deleted routine when its page was opened directly", async () => {
    const deletion = createDeferred<void>();
    let listRequests = 0;
    server.use(
      http.delete(apiRoutes.routine, async () => {
        await deletion.promise;
        return new HttpResponse(null, { status: 204 });
      }),
      http.get(apiRoutes.routines, () => {
        listRequests += 1;
        return HttpResponse.json(routines);
      }),
    );
    const { user } = renderAppAt(`/routines/${hiddenRoutine.id}/edit/delete`);

    await user.click(await screen.findByRole("button", { name: "Confirm" }));

    expect(listRequests).toBe(0);
    deletion.resolve();
    await waitFor(() => expect(listRequests).toBe(1));
  });

  it("returns to the hidden routines after deleting one of them", async () => {
    const { user } = await openHiddenRoutine();

    await user.click(screen.getByRole("link", { name: "Delete Routine" }));
    await screen.findByRole("dialog", { name: "Delete Routine" });
    await user.click(screen.getByRole("button", { name: "Confirm" }));

    expect(
      await screen.findByRole("heading", { name: "Hidden Routines" }),
    ).toBeVisible();
  });

  it("never asks for a routine it just deleted", async () => {
    const list = createDeferred<void>();
    const onRoutineRequest = vi.fn();
    server.use(
      http.get(apiRoutes.routines, async () => {
        await list.promise;
        return HttpResponse.json(routines);
      }),
    );
    server.events.on("request:start", ({ request }) => {
      if (request.url.endsWith(`/routines/${hiddenRoutine.id}`))
        onRoutineRequest(request.method);
    });
    const { user } = renderAppAt(`/routines/${hiddenRoutine.id}/edit/delete`);

    await user.click(await screen.findByRole("button", { name: "Confirm" }));
    await waitFor(() =>
      expect(onRoutineRequest).toHaveBeenCalledWith("DELETE"),
    );
    await new Promise((resolve) => setTimeout(resolve, 100));
    list.resolve();
    await screen.findByRole("heading", { name: "Hidden Routines" });
    server.events.removeAllListeners();

    expect(onRoutineRequest.mock.calls.flat()).toEqual(["GET", "DELETE"]);
  });
});
