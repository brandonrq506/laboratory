import { Outlet, createFileRoute } from "@tanstack/react-router";
import { TASK } from "@/constants/entities";
import { getPageTitle } from "@/utils/get-page-title";
import { mapApiNotFoundToRouteNotFound } from "@/utils/map-api-not-found-to-route-not-found";
import { taskByIdQueryOptions } from "@/features/tasks/api/queries";
import { validateIdParam } from "@/utils/validate-id-param";

export const Route = createFileRoute("/__protected/timer/$taskId")({
  staticData: { modal: true },
  params: validateIdParam("taskId"),
  loader: ({ context: { queryClient }, params: { taskId } }) =>
    mapApiNotFoundToRouteNotFound(
      queryClient.query({
        ...taskByIdQueryOptions(taskId),
        staleTime: "static",
      }),
      TASK,
    ),
  head: ({ loaderData }) => ({
    meta: [
      {
        title: getPageTitle(
          loaderData?.optional_name || loaderData?.activity.name || "Task",
        ),
      },
    ],
  }),
  component: RouteComponent,
});

function RouteComponent() {
  return <Outlet />;
}
