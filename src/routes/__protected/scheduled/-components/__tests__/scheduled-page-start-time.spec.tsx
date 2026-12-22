import {
  Outlet,
  RouterProvider,
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
} from "@tanstack/react-router";
import { fireEvent, render, screen, waitFor, within } from "@/test/test-utils";
import userEvent from "@testing-library/user-event";

import { HttpResponse, http } from "msw";
import { SCHEDULED_LIST_DATE, scheduledTasks } from "@/test/store/tasks";
import { Route } from "@/routes/__protected/scheduled/route";
import { apiRoutes } from "@/test/handlers/api-routes";
import { server } from "@/test/server";
import { validateDateSearch } from "@/utils/search";

const NEXT_DATE = "2030-01-16";

const renderPage = async () => {
  const root = createRootRoute({ component: Outlet });
  const protectedRoute = createRoute({
    getParentRoute: () => root,
    id: "__protected",
    component: Outlet,
  });
  const scheduled = createRoute({
    getParentRoute: () => protectedRoute,
    path: "scheduled",
    component: Route.options.component,
    validateSearch: (search) => validateDateSearch(search.date),
  });
  const timer = createRoute({
    getParentRoute: () => protectedRoute,
    path: "timer",
    component: () => <p>Timer page</p>,
  });
  const router = createRouter({
    routeTree: root.addChildren([
      protectedRoute.addChildren([scheduled, timer]),
    ]),
    history: createMemoryHistory({
      initialEntries: [`/scheduled?date=${SCHEDULED_LIST_DATE}`],
    }),
  });
  await router.load();
  render(<RouterProvider router={router} />);
  return { router };
};

describe("scheduled page start time lifetime", () => {
  beforeEach(() => {
    vi.spyOn(window, "scrollTo").mockImplementation(() => undefined);
  });

  afterEach(() => vi.restoreAllMocks());

  it("updates immediately, survives date changes, clears, and resets after leaving", async () => {
    const user = userEvent.setup();
    const { router } = await renderPage();
    const input = await screen.findByLabelText("Starting at");
    fireEvent.change(input, { target: { value: "06:30" } });

    const task = await screen.findByRole("link", {
      name: new RegExp(scheduledTasks[0].activity.display_name),
    });
    expect(within(task).getByText("06:30 AM")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Next date" }));
    await waitFor(() => {
      expect(screen.getByLabelText("Date Filter")).toHaveValue(NEXT_DATE);
    });
    expect(screen.getByLabelText("Starting at")).toHaveValue("06:30");
    expect(await screen.findByText("06:30 AM")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Clear" }));
    expect(screen.getByLabelText("Starting at")).toHaveValue("");
    expect(screen.queryByText("06:30 AM")).not.toBeInTheDocument();

    fireEvent.change(input, { target: { value: "07:00" } });
    await router.navigate({ to: "/timer" });
    expect(await screen.findByText("Timer page")).toBeInTheDocument();
    await router.navigate({ to: "/scheduled", search: { date: NEXT_DATE } });
    expect(await screen.findByLabelText("Starting at")).toHaveValue("");
  });

  it("keeps the input usable on an empty day", async () => {
    server.use(http.get(apiRoutes.tasks, () => HttpResponse.json([])));
    await renderPage();

    const input = await screen.findByLabelText("Starting at");
    fireEvent.change(input, { target: { value: "00:00" } });

    expect(await screen.findByText("No Tasks")).toBeInTheDocument();
    expect(input).toHaveValue("00:00");
    expect(screen.getByRole("button", { name: "Clear" })).toBeInTheDocument();
  });
});
