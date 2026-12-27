import { createFileRoute, redirect } from "@tanstack/react-router";
import { FullScreenLoading } from "@/components/core";
import { MainLayout } from "@/components/layout";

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
  return <MainLayout />;
}
