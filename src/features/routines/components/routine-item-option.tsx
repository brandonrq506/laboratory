import { AddableOption } from "@/features/tasks/components/addable-option";
import type { CreateRoutineItemPayload } from "../types/routine";
import { useCreateRoutineItem } from "../api/tanstack/use-create-routine-item";

interface Props {
  dotStyles?: string;
  name: string;
  payload: CreateRoutineItemPayload;
}

export const RoutineItemOption = ({ dotStyles, name, payload }: Props) => {
  const { mutate, reset, status } = useCreateRoutineItem();

  return (
    <AddableOption
      dotStyles={dotStyles}
      name={name}
      onAdd={() => mutate(payload)}
      reset={reset}
      status={status}
    />
  );
};
