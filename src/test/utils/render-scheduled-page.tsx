import {
  Outlet,
  RouterProvider,
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
} from "@tanstack/react-router";
import { render, screen } from "@/test/test-utils";
import { DayWindowSettings } from "@/features/day-windows/components/day-window-settings";
import { Route } from "@/routes/__protected/scheduled/route";

export const renderScheduledPage = async (url: string) => {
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
    validateSearch: Route.options.validateSearch,
  });
  const task = createRoute({
    getParentRoute: () => scheduled,
    path: "$taskId",
    component: () => <p>Open task</p>,
  });
  const settings = createRoute({
    getParentRoute: () => protectedRoute,
    path: "settings",
    component: DayWindowSettings,
  });
  const router = createRouter({
    routeTree: root.addChildren([
      protectedRoute.addChildren([scheduled.addChildren([task]), settings]),
    ]),
    history: createMemoryHistory({ initialEntries: [url] }),
  });
  await router.load();
  render(<RouterProvider router={router} />);
  const input = await screen.findByLabelText("Start at");
  return { input, router };
};
