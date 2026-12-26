import { AuthProvider, useAuth } from "@/features/auth/stores";
import { HttpResponse, http } from "msw";
import {
  RouterProvider,
  createMemoryHistory,
  createRouter,
} from "@tanstack/react-router";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import {
  createQueryWrapper,
  createTestQueryClient,
} from "@/test/utils/query-client";
import { apiRoutes } from "@/test/handlers/api-routes";
import { routeTree } from "@/routeTree.gen";
import { server } from "@/test/server";

vi.mock("@/libs/tanstack-devtools", () => ({
  TanStackDevtoolsWrapper: () => null,
}));

const renderSignedOutAt = (url: string) => {
  const queryClient = createTestQueryClient();
  const router = createRouter({
    routeTree,
    history: createMemoryHistory({ initialEntries: [url] }),
    context: { queryClient, auth: undefined! },
  });
  const App = () => (
    <RouterProvider router={router} context={{ auth: useAuth() }} />
  );

  render(
    <AuthProvider>
      <App />
    </AuthProvider>,
    { wrapper: createQueryWrapper(queryClient) },
  );

  return { router, user: userEvent.setup() };
};

beforeEach(() => {
  vi.spyOn(window, "scrollTo").mockImplementation(() => {});
});

afterEach(() => vi.restoreAllMocks());

describe("Login page", () => {
  it("lets a dialog opened by signing in close for good", async () => {
    server.use(
      http.post(apiRoutes.session, () =>
        HttpResponse.json({ access_token: "token" }, { status: 201 }),
      ),
    );
    const { router, user } = renderSignedOutAt("/timer/new");

    await user.type(await screen.findByLabelText("Email"), "user@example.com");
    await user.type(screen.getByLabelText("Password"), "password");
    await user.click(screen.getByRole("button", { name: "Sign In" }));
    await screen.findByRole("dialog");
    await user.keyboard("{Escape}");

    await waitFor(() => expect(router.state.location.pathname).toBe("/timer"));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  });
});
