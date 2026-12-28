import { createFileRoute } from "@tanstack/react-router";
import { routineByIdQueryOptions } from "@/features/routines/api/queries";
import { useNavigateBack } from "@/hooks/use-navigate-back";
import { useSuspenseQuery } from "@tanstack/react-query";

import { DeleteRoutineDialog } from "@/features/routines/components/delete-routine-dialog";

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
  const { data: routine } = useSuspenseQuery(
    routineByIdQueryOptions(routineId),
  );

  return (
    <DeleteRoutineDialog
      isOpen={true}
      onClose={navigateBack}
      onDelete={() =>
        navigate({
          to: "/routines",
          search: { hidden: routine.hidden_at ? true : undefined },
          replace: true,
        })
      }
      routine={routine}
    />
  );
}
