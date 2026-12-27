/** Unlike `renderAppAt`, uses the real `AuthProvider`, so specs control the session with MSW. */
import { AuthProvider, useAuth } from "@/features/auth/stores";
import {
  RouterProvider,
  createMemoryHistory,
  createRouter,
} from "@tanstack/react-router";
import { render } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { createQueryWrapper, createTestQueryClient } from "./query-client";
import { routeTree } from "@/routeTree.gen";

export const renderAppWithRealAuthAt = (url: string) => {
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
    <AuthProvider router={router}>
      <App />
    </AuthProvider>,
    { wrapper: createQueryWrapper(queryClient) },
  );

  return { queryClient, router, user: userEvent.setup() };
};
