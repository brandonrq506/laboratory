import { AddDialog } from "@/features/tasks/components/add-dialog";
import { NestableRoutineOptions } from "./nestable-routine-options";
import { RoutineItemOption } from "./routine-item-option";

import { routineByIdQueryOptions } from "../api/queries";
import { useCreateRoutineItem } from "../api/tanstack/use-create-routine-item";
import { useSuspenseQuery } from "@tanstack/react-query";

interface Props {
  newActivityName?: string;
  onClose: () => void;
  routineId: number;
}

export const AddRoutineItemsDialog = ({
  newActivityName,
  onClose,
  routineId,
}: Props) => {
  const { data: routine } = useSuspenseQuery(
    routineByIdQueryOptions(routineId),
  );
  const { mutate: addNewActivity, reset, status } = useCreateRoutineItem();

  return (
    <AddDialog
      itemsName="items"
      newActivityName={newActivityName}
      newActivityStatus={status}
      onActivityCreated={({ id }, insertMode) =>
        addNewActivity({ activityId: id, insertMode, routineId })
      }
      onClose={onClose}
      renderActivity={(activity, insertMode, pickedSeconds) => (
        <RoutineItemOption
          activity={activity}
          name={activity.name}
          payload={{ activityId: activity.id, insertMode, routineId }}
          pickedSeconds={pickedSeconds}
        />
      )}
      renderRoutines={(query, insertMode) => (
        <NestableRoutineOptions
          insertMode={insertMode}
          query={query}
          routineId={routineId}
        />
      )}
      resetNewActivityStatus={reset}
      title={`Add to ${routine.name}`}
    />
  );
};
