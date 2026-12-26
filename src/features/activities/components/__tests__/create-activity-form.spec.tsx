import { HttpResponse, http } from "msw";
import { screen, waitFor } from "@/test/test-utils";

import { activities } from "@/test/store/activities";
import { apiRoutes } from "@/test/handlers/api-routes";
import { categories } from "@/test/store/categories";
import { renderAppAt } from "@/test/utils/render-app-at";
import { server } from "@/test/server";

vi.mock("@/libs/tanstack-devtools", () => ({
  TanStackDevtoolsWrapper: () => null,
}));

const openAddActivity = async () => {
  const created: unknown[] = [];
  server.use(
    http.post(apiRoutes.activities, async ({ request }) => {
      created.push(await request.json());
      return HttpResponse.json(activities[0], { status: 201 });
    }),
  );

  const view = renderAppAt("/activities/new");
  await screen.findByRole("dialog", { name: "Add Activity" });

  return { ...view, created };
};

beforeEach(() => {
  vi.spyOn(window, "scrollTo").mockImplementation(() => {});
});

afterEach(() => vi.restoreAllMocks());

describe("CreateActivityForm", () => {
  it("saves a name, a category and an expected time", async () => {
    const { created, router, user } = await openAddActivity();

    await user.type(screen.getByLabelText("Name*"), "Yoga");
    await user.click(screen.getByRole("button", { name: "Add Activity" }));

    await waitFor(() =>
      expect(router.state.location.pathname).toBe("/activities"),
    );
    expect(created).toEqual([
      {
        category_id: categories[0].id,
        name: "Yoga",
        exp_seconds: 1800,
        exp_seconds_options: [],
      },
    ]);
  });

  it("returns to the Activities page with ✕, with nothing saved", async () => {
    const { created, router, user } = await openAddActivity();

    await user.type(screen.getByLabelText("Name*"), "Yoga");
    await user.click(screen.getByRole("button", { name: "Close" }));

    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(router.state.location.pathname).toBe("/activities");
    expect(created).toEqual([]);
  });
});
