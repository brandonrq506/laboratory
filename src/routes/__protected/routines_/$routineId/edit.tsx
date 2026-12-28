import { Outlet, createFileRoute } from "@tanstack/react-router";
import { getPageTitle } from "@/utils/get-page-title";
import { mapApiNotFoundToRouteNotFound } from "@/utils/map-api-not-found-to-route-not-found";
import { routineByIdQueryOptions } from "@/features/routines/api/queries";
import { useNavigateBack } from "@/hooks/use-navigate-back";
import { validateIdParam } from "@/utils/validate-id-param";

import { AddLink } from "@/components/core/button/add-link";
import { Button } from "@/components/core/button/button";
import { ChevronLeftIcon } from "@heroicons/react/24/outline";
import { EditRoutineActions } from "./-components/edit-routine-actions";
import { EditRoutineForm } from "@/features/routines/components/edit-routine-form";
import { PageHeaderWithActions } from "@/components/layout/headings/page-header-with-actions";
import { RoutineItemList } from "@/features/routines/components/routine-item-list";
import { SectionHeaderWithAction } from "@/components/layout/headings/section-header-with-action";

import { ITEMS, ROUTINE, ROUTINES } from "@/constants/entities";
import { ADD } from "@/constants/actions";

export const Route = createFileRoute("/__protected/routines_/$routineId/edit")({
  params: validateIdParam("routineId"),
  loader: ({ context: { queryClient }, params: { routineId } }) =>
    mapApiNotFoundToRouteNotFound(
      queryClient.query({
        ...routineByIdQueryOptions(routineId),
        staleTime: "static",
      }),
      ROUTINE,
    ),
  head: ({ loaderData }) => ({
    meta: [{ title: getPageTitle(loaderData?.name ?? "Routine") }],
  }),
  component: RouteComponent,
});

function RouteComponent() {
  const { routineId } = Route.useParams();
  const navigateBack = useNavigateBack({ fallback: "/routines" });

  return (
    <div className="mx-auto max-w-2xl">
      <Button
        variant="secondary"
        size="sm"
        className="mb-4"
        startIcon={<ChevronLeftIcon className="size-4" aria-hidden />}
        onClick={navigateBack}>
        {ROUTINES}
      </Button>

      <PageHeaderWithActions
        title="Edit Routine"
        className="mb-4"
        actions={<EditRoutineActions />}
      />
      <EditRoutineForm />

      <SectionHeaderWithAction
        title="Activities"
        className="mt-6 pr-2.5"
        action={
          <AddLink
            to="/routines/$routineId/edit/add"
            params={{ routineId }}
            aria-label={`${ADD} ${ITEMS}`}
          />
        }
      />
      <RoutineItemList />
      <Outlet />
    </div>
  );
}
