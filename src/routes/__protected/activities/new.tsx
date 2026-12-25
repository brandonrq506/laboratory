import { useNavigateBack } from "@/hooks";

import { CreateActivityModal } from "@/features/activities/components";
import { categoryListQueryOptions } from "@/features/categories/api/queries";
import { createFileRoute } from "@tanstack/react-router";
import { getPageTitle } from "@/utils";

export const Route = createFileRoute("/__protected/activities/new")({
  loader: ({ context }) =>
    context.queryClient.query({
      ...categoryListQueryOptions(),
      staleTime: "static",
    }),
  staticData: { modal: true },
  head: () => ({ meta: [{ title: getPageTitle("New Activity") }] }),
  component: RouteComponent,
});

function RouteComponent() {
  const navigateBack = useNavigateBack({ fallback: "/activities" });

  return <CreateActivityModal onClose={navigateBack} />;
}
