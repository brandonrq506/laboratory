import {
  Outlet,
  createFileRoute,
  redirect,
  useMatches,
} from "@tanstack/react-router";
import { FullScreenLoading } from "@/components/core/loading/full-screen-loading";
import { MainLayout } from "@/components/layout/main/main-layout";

export const Route = createFileRoute("/__protected")({
  beforeLoad: async ({ context: { auth }, location }) => {
    if (await auth.ensureSession()) return;

    throw redirect({
      to: "/login",
      search: {
        redirect: location.href,
      },
    });
  },
  pendingComponent: FullScreenLoading,
  component: RouteComponent,
});

function RouteComponent() {
  const isFullScreen = useMatches({
    select: (matches) =>
      matches.some(({ staticData }) => staticData.fullScreen),
  });

  return isFullScreen ? <Outlet /> : <MainLayout />;
}
