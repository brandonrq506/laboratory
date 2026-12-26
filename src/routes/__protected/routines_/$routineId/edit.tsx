import { Outlet, createFileRoute } from "@tanstack/react-router";
import {
  getPageTitle,
  mapApiNotFoundToRouteNotFound,
  validateIdParam,
} from "@/utils";
import { routineByIdQueryOptions } from "@/features/routines/api/queries";
import { useNavigateBack } from "@/hooks";

import {
  AddRoutineItemMenu,
  EditRoutineForm,
  RoutineItemList,
} from "@/features/routines/components";
import {
  PageHeaderWithActions,
  SectionHeaderWithAction,
} from "@/components/layout";
import { Button } from "@/components/core";
import { ChevronLeftIcon } from "@heroicons/react/24/outline";
import { EditRoutineActions } from "./-components/edit-routine-actions";

import { ROUTINE, ROUTINES } from "@/constants/entities";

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
        action={<AddRoutineItemMenu routineId={routineId} />}
      />
      <RoutineItemList />
      <Outlet />
    </div>
  );
}
