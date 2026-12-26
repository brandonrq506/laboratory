import { AddDialog } from "@/features/tasks/components/add-dialog";
import { NestableRoutineOptions } from "./nestable-routine-options";
import { RoutineItemOption } from "./routine-item-option";

import { getColorByName } from "@/features/colors/utils/get-color-by-name";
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
      renderActivity={({ category, display_name, id }, insertMode) => (
        <RoutineItemOption
          dotStyles={getColorByName(category.color).fillClass}
          name={display_name}
          payload={{ activityId: id, insertMode, routineId }}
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
