import { useCreateRoutine } from "../api/tanstack/use-create-routine";
import { useNavigate } from "@tanstack/react-router";

import { ADD } from "@/constants/actions";
import { ROUTINE } from "@/constants/entities";
import { RoutineForm } from "./routine-form";

import type { RoutineForm as RoutineFormType } from "../types/routine-form";

export const CreateRoutineForm = () => {
  const navigate = useNavigate();
  const { mutateAsync } = useCreateRoutine();

  const onSubmit = async (values: RoutineFormType) => {
    await mutateAsync(
      { name: values.name },
      {
        onSuccess(data) {
          navigate({
            to: "/routines/$routineId/edit",
            params: { routineId: data.id },
            replace: true,
          });
        },
      },
    );
  };

  return (
    <RoutineForm submitButtonText={`${ADD} ${ROUTINE}`} onSubmit={onSubmit} />
  );
};
