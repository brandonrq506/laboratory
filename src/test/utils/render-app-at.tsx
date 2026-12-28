import {
  RouterProvider,
  createMemoryHistory,
  createRouter,
} from "@tanstack/react-router";
import { act, render } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { createQueryWrapper, createTestQueryClient } from "./query-client";
import { AuthContext } from "@/features/auth/stores/auth-context";
import { routeTree } from "@/routeTree.gen";

export const renderAppAt = (url: string) => {
  const queryClient = createTestQueryClient();
  const auth = {
    isAuth: true,
    isLoading: false,
    login: () => {},
    logout: () => Promise.resolve(),
    ensureSession: () => Promise.resolve(true),
  };
  const router = createRouter({
    routeTree,
    history: createMemoryHistory({ initialEntries: [url] }),
    context: { queryClient, auth },
  });

  render(
    <AuthContext value={auth}>
      <RouterProvider router={router} />
    </AuthContext>,
    { wrapper: createQueryWrapper(queryClient) },
  );

  const goBack = () => act(() => router.history.back());

  return { goBack, router, user: userEvent.setup() };
};
