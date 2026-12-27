import { render, screen } from "@/test/test-utils";
import userEvent from "@testing-library/user-event";

import {
  RouterProvider,
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
} from "@tanstack/react-router";

import { LogoutButton } from "../logout-button";
import { createDeferred } from "@/test/utils/create-deferred";

const { mutateAsync } = vi.hoisted(() => ({ mutateAsync: vi.fn() }));

vi.mock("@/features/auth/api/tanstack/use-logout", () => ({
  useLogout: () => ({ mutateAsync }),
}));

describe("LogoutButton", () => {
  afterEach(() => vi.restoreAllMocks());

  it("opens the login page after logout completes", async () => {
    const user = userEvent.setup();
    const logout = createDeferred<void>();
    mutateAsync.mockReturnValue(logout.promise);

    const rootRoute = createRootRoute();
    const protectedRoute = createRoute({
      getParentRoute: () => rootRoute,
      path: "/activities",
      component: LogoutButton,
    });
    const loginRoute = createRoute({
      getParentRoute: () => rootRoute,
      path: "/login",
      component: () => <h1>Login</h1>,
    });
    const router = createRouter({
      routeTree: rootRoute.addChildren([protectedRoute, loginRoute]),
      history: createMemoryHistory({ initialEntries: ["/activities"] }),
      defaultPendingMinMs: 0,
    });
    vi.spyOn(window, "scrollTo").mockImplementation(() => {});

    await router.load();
    render(<RouterProvider router={router} />);
    const button = await screen.findByRole("button", {
      name: /logout button/i,
    });

    await user.click(button);

    expect(mutateAsync).toHaveBeenCalledTimes(1);
    expect(router.state.location.pathname).toBe("/activities");

    logout.resolve();

    expect(
      await screen.findByRole("heading", { name: "Login" }),
    ).toBeInTheDocument();
    expect(router.state.location.pathname).toBe("/login");
  });
});
