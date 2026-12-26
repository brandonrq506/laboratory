import type { ActivityWithCategory } from "@/features/activities/types/activity";
import { AddableOption } from "@/features/tasks/components/addable-option";
import type { CreateRoutineItemPayload } from "../types/routine";
import { useCreateRoutineItem } from "../api/tanstack/use-create-routine-item";

interface Props {
  activity?: ActivityWithCategory;
  name: string;
  payload: CreateRoutineItemPayload;
  pickedSeconds?: number;
}

export const RoutineItemOption = ({
  activity,
  name,
  payload,
  pickedSeconds,
}: Props) => {
  const { mutate, reset, status } = useCreateRoutineItem();

  return (
    <AddableOption
      activity={activity}
      name={name}
      onAdd={(expectedSeconds) => mutate({ ...payload, expectedSeconds })}
      pickedSeconds={pickedSeconds}
      reset={reset}
      status={status}
    />
  );
};
