import { useSuspenseQuery } from "@tanstack/react-query";

import { Link, getRouteApi } from "@tanstack/react-router";
import { HideRoutineButton } from "@/features/routines/components/hide-routine-btn";
import { TrashIcon } from "@heroicons/react/24/outline";
import { UnhideRoutineButton } from "@/features/routines/components/unhide-routine-btn";
import { routineByIdQueryOptions } from "@/features/routines/api/queries";

const routeApi = getRouteApi("/__protected/routines_/$routineId/edit");

export const EditRoutineActions = () => {
  const { routineId } = routeApi.useParams();
  const { data } = useSuspenseQuery(routineByIdQueryOptions(routineId));

  const isHidden = Boolean(data.hidden_at);

  return (
    <>
      <Link
        to="/routines/$routineId/edit/delete"
        params={{ routineId }}
        className="p-1.5">
        <span className="sr-only">Delete Routine</span>
        <TrashIcon className="text-danger-text size-5" />
      </Link>
      {isHidden ? (
        <UnhideRoutineButton routineId={routineId} />
      ) : (
        <HideRoutineButton routineId={routineId} />
      )}
    </>
  );
};
