import { PageHeaderWithActions } from "@/components/layout/headings/page-header-with-actions";

import { Outlet, createFileRoute } from "@tanstack/react-router";
import { ActivityTable } from "@/features/activities/components/activity-table";
import { PlusIcon } from "@heroicons/react/24/outline";
import { ResponsiveLinkButton } from "@/components/core/button/responsive-link-button";
import { activityListQueryOptions } from "@/features/activities/api/queries";

import { ACTIVITIES, ACTIVITY } from "@/constants/entities";
import { ADD } from "@/constants/actions";
import { getPageTitle } from "@/utils/get-page-title";

export const Route = createFileRoute("/__protected/activities")({
  loader: ({ context }) =>
    context.queryClient.query({
      ...activityListQueryOptions(),
      staleTime: "static",
    }),
  head: () => ({ meta: [{ title: getPageTitle("Activities") }] }),
  component: RouteComponent,
});

function RouteComponent() {
  return (
    <div>
      <PageHeaderWithActions
        title={ACTIVITIES}
        actions={
          <ResponsiveLinkButton
            to="/activities/new"
            size="lg"
            startIcon={
              <PlusIcon className="size-5" aria-hidden />
            }>{`${ADD} ${ACTIVITY}`}</ResponsiveLinkButton>
        }
      />

      <ActivityTable />
      <Outlet />
    </div>
  );
}
