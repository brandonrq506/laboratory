import { HttpResponse, http } from "msw";
import { screen, waitFor } from "@/test/test-utils";

import { activities } from "@/test/store/activities";
import { apiRoutes } from "@/test/handlers/api-routes";
import { renderAppAt } from "@/test/utils/render-app-at";
import { server } from "@/test/server";

vi.mock("@/libs/tanstack-devtools", () => ({
  TanStackDevtoolsWrapper: () => null,
}));

const [activity] = activities;

beforeEach(() => {
  vi.spyOn(window, "scrollTo").mockImplementation(() => {});
});

afterEach(() => vi.restoreAllMocks());

describe("EditActivityForm", () => {
  it("renames the activity", async () => {
    const edits: unknown[] = [];
    server.use(
      http.patch(apiRoutes.activity, async ({ request }) => {
        edits.push(await request.json());
        return HttpResponse.json(activity);
      }),
    );
    const { router, user } = renderAppAt(`/activities/${activity.id}/edit`);
    await screen.findByRole("dialog", { name: "Edit Activity" });
    const nameField = screen.getByLabelText("Name*");

    expect(nameField).toHaveValue(activity.name);

    await user.clear(nameField);
    await user.type(nameField, "Yoga");
    await user.click(screen.getByRole("button", { name: "Update Activity" }));

    await waitFor(() =>
      expect(router.state.location.pathname).toBe("/activities"),
    );
    expect(edits).toEqual([
      {
        category_id: activity.category.id,
        name: "Yoga",
        exp_seconds: activity.exp_seconds,
        exp_seconds_options: [],
      },
    ]);
  });
});
