import "./index.css";
import ReactDOM from "react-dom/client";
import { StrictMode } from "react";

// Import the generated route tree
import { routeTree } from "./routeTree.gen";

import "@/libs/auth-interceptors";
import { RouterProvider, createRouter } from "@tanstack/react-router";
import { AuthProvider } from "./features/auth/stores/auth-provider";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "./libs/tanstack-query/query-client";
import { useAuth } from "./features/auth/stores/use-auth";

import { startPreferencesStorageSync } from "./features/user-preferences/stores/preferences-storage-sync";

const disposeStorageSync = startPreferencesStorageSync(queryClient);
// Prevent duplicate global listeners after Vite replaces this module in development.
import.meta.hot?.dispose(disposeStorageSync);

// Create a new router instance
const TanStackQueryProviderContext = { queryClient };

const router = createRouter({
  routeTree,
  defaultPreload: "intent",
  defaultStructuralSharing: true,
  defaultPreloadStaleTime: 0,
  /*
    Scroll behavior. Standard pages reset to the top: the default per-entry scroll key
    makes every forward navigation a cache miss, so the window scrolls to top even on
    revisit. Modal pages, rendered over an index page's <Outlet/>, keep scroll — returning
    false leaves scroll untouched on open, and closing the modal (history back) restores it.
  */
  // eslint-disable-next-line no-use-before-define
  scrollRestoration: ({ location }) => !isModalLocation(location.pathname),
  context: {
    ...TanStackQueryProviderContext,
    auth: undefined!,
  },
});

// True when the matched route chain is flagged `staticData: { modal: true }`.
function isModalLocation(pathname: string): boolean {
  const [matchedRoutes] = router.getMatchedRoutes(pathname);
  return matchedRoutes.some(
    (route) => route.options.staticData?.modal === true,
  );
}

// Register the router instance for type safety
declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
  // Lets routes declare `staticData`: `modal` opts out of scroll reset, and `fullScreen` out of the menu.
  interface StaticDataRouteOption {
    fullScreen?: boolean;
    modal?: boolean;
  }
}

function InnerApp() {
  const auth = useAuth();
  return <RouterProvider router={router} context={{ auth }} />;
}

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider router={router}>
        <InnerApp />
      </AuthProvider>
    </QueryClientProvider>
  );
}

ReactDOM.createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
