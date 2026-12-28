import { Outlet, createFileRoute } from "@tanstack/react-router";
import { CATEGORY } from "@/constants/entities";
import { categoryByIdQueryOptions } from "@/features/categories/api/queries";
import { getPageTitle } from "@/utils/get-page-title";
import { mapApiNotFoundToRouteNotFound } from "@/utils/map-api-not-found-to-route-not-found";
import { validateIdParam } from "@/utils/validate-id-param";

export const Route = createFileRoute(
  "/__protected/settings/categories/$categoryId",
)({
  staticData: { modal: true },
  params: validateIdParam("categoryId"),
  loader: ({ context: { queryClient }, params: { categoryId } }) =>
    mapApiNotFoundToRouteNotFound(
      queryClient.query({
        ...categoryByIdQueryOptions(categoryId),
        staleTime: "static",
      }),
      CATEGORY,
    ),
  head: ({ loaderData }) => ({
    meta: [{ title: getPageTitle(loaderData?.name ?? "Category") }],
  }),
  component: RouteComponent,
});

function RouteComponent() {
  return <Outlet />;
}
