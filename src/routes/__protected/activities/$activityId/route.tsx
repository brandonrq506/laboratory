import { Outlet, createFileRoute } from "@tanstack/react-router";
import { ACTIVITY } from "@/constants/entities";
import { activityByIdQueryOptions } from "@/features/activities/api/queries";
import { getPageTitle } from "@/utils/get-page-title";
import { mapApiNotFoundToRouteNotFound } from "@/utils/map-api-not-found-to-route-not-found";
import { validateIdParam } from "@/utils/validate-id-param";

export const Route = createFileRoute("/__protected/activities/$activityId")({
  staticData: { modal: true },
  params: validateIdParam("activityId"),
  loader: ({ context: { queryClient }, params: { activityId } }) =>
    mapApiNotFoundToRouteNotFound(
      queryClient.query({
        ...activityByIdQueryOptions(activityId),
        staleTime: "static",
      }),
      ACTIVITY,
    ),
  head: ({ loaderData }) => ({
    meta: [{ title: getPageTitle(loaderData?.name ?? "Activity") }],
  }),
  component: RouteComponent,
});

function RouteComponent() {
  return <Outlet />;
}
