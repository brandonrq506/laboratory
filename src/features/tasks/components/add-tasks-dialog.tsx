import { format, parseISO } from "date-fns";

import { ActivityOption } from "./activity-option";
import { AddDialog } from "./add-dialog";
import { RoutineOptions } from "./routine-options";

import { localDateToUtc } from "@/utils/date-conversion";
import { useCreateScheduledTask } from "../api/tanstack/use-create-scheduled-task";

interface Props {
  date?: string;
  newActivityName?: string;
  onClose: () => void;
}

export const AddTasksDialog = ({ date, newActivityName, onClose }: Props) => {
  const { mutate: addNewActivity, reset, status } = useCreateScheduledTask();

  const scheduledAt = date && localDateToUtc(date);
  const day = date ? format(parseISO(date), "EEE, MMM d") : "today";

  return (
    <AddDialog
      itemsName="tasks"
      newActivityName={newActivityName}
      newActivityStatus={status}
      onActivityCreated={(activity, insertMode) =>
        addNewActivity({ activity, insertMode, scheduledAt })
      }
      onClose={onClose}
      renderActivity={(activity, insertMode, pickedSeconds) => (
        <ActivityOption
          activity={activity}
          pickedSeconds={pickedSeconds}
          placement={{ insertMode, scheduledAt }}
        />
      )}
      renderRoutines={(query, insertMode) => (
        <RoutineOptions placement={{ insertMode, scheduledAt }} query={query} />
      )}
      resetNewActivityStatus={reset}
      title={`Add to ${day}`}
    />
  );
};
