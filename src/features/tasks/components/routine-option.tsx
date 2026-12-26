import { AddableOption } from "./addable-option";
import type { RoutineWithItems } from "@/features/routines/types/routine";
import type { TaskPlacement } from "../types/task";
import { useApplyRoutine } from "@/features/routines/api/tanstack/use-apply-routine";

interface Props {
  placement: TaskPlacement;
  routine: RoutineWithItems;
}

export const RoutineOption = ({ placement, routine }: Props) => {
  const { mutate, reset, status } = useApplyRoutine();

  return (
    <AddableOption
      name={routine.name}
      onAdd={() => mutate({ routineId: routine.id, ...placement })}
      reset={reset}
      status={status}
    />
  );
};
