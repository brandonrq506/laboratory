import {
  HeadContent,
  Outlet,
  createRootRouteWithContext,
} from "@tanstack/react-router";

import { Fragment } from "react/jsx-runtime";
import { TanStackDevtoolsWrapper } from "@/libs/tanstack-devtools";

import type { AuthContextType } from "@/features/auth/stores/auth-context-type";
import { NotFoundPage } from "./-components/not-found-page";
import type { QueryClient } from "@tanstack/react-query";
import { RouteErrorPage } from "./-components/route-error-page";
import { getPageTitle } from "@/utils/get-page-title";
import { useApplyTheme } from "@/features/user-preferences/hooks/use-apply-theme";

interface MyRouterContext {
  queryClient: QueryClient;
  auth: AuthContextType;
}

export const Route = createRootRouteWithContext<MyRouterContext>()({
  head: () => ({ meta: [{ title: getPageTitle("Laboratory") }] }),
  component: RootComponent,
  notFoundComponent: NotFoundPage,
  errorComponent: RouteErrorPage,
});

function RootComponent() {
  useApplyTheme();

  return (
    <Fragment>
      <HeadContent />
      <Outlet />
      <TanStackDevtoolsWrapper />
    </Fragment>
  );
}
