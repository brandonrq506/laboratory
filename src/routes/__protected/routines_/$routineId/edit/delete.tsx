import { createFileRoute, getRouteApi } from "@tanstack/react-router";
import { useNavigateBack } from "@/hooks";

import { DeleteRoutineDialog } from "@/features/routines/components";

const editRouteApi = getRouteApi("/__protected/routines_/$routineId/edit");

export const Route = createFileRoute(
  "/__protected/routines_/$routineId/edit/delete",
)({
  staticData: { modal: true },
  component: RouteComponent,
});

function RouteComponent() {
  const navigateBack = useNavigateBack({
    fallback: "/routines/$routineId/edit",
  });
  const navigate = Route.useNavigate();
  const { routineId } = Route.useParams();
  const { hidden_at: hiddenAt } = editRouteApi.useLoaderData();

  return (
    <DeleteRoutineDialog
      isOpen={true}
      onClose={navigateBack}
      onDelete={() =>
        navigate({
          to: "/routines",
          search: { hidden: hiddenAt ? true : undefined },
          replace: true,
        })
      }
      routineId={routineId}
    />
  );
}
