import { useForm } from "react-hook-form";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useUpdateRoutine } from "../api/tanstack/use-update-routine";

import { getRouteApi } from "@tanstack/react-router";
import { routineByIdQueryOptions } from "../api/queries";

import type { EditRoutineForm as FormType } from "../types/routine-form";

import { Button } from "@/components/core/button/button";
import { TextInput } from "@/components/form/text-input/text-input";
import { TimeInput } from "@/components/form/time-input/time-input";
import { UPDATE } from "@/constants/actions";
import { wallClockTransform } from "@/components/form/time-input/utils/time-input-transforms";

const routeApi = getRouteApi("/__protected/routines_/$routineId/edit");

export const EditRoutineForm = () => {
  const { routineId } = routeApi.useParams();
  const { data } = useSuspenseQuery(routineByIdQueryOptions(routineId));
  const { mutateAsync, isPending } = useUpdateRoutine();

  const { control, formState, handleSubmit, register } = useForm<FormType>({
    values: { name: data.name, start_time: data.start_time ?? "" },
  });
  const { errors, isSubmitting } = formState;

  const onSubmit = async (values: FormType) => {
    await mutateAsync({
      routineId,
      routine: {
        name: values.name,
        start_time: values.start_time === "" ? null : values.start_time,
      },
    });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <div className="flex w-full justify-between gap-4">
        <TextInput
          showAsterisk
          hideLabel
          className="grow"
          label="Name"
          placeholder="Routine Name"
          error={errors.name?.message}
          registration={register("name", {
            required: "Name is required",
          })}
        />

        <TimeInput
          control={control}
          name="start_time"
          transform={wallClockTransform}
          label="Start Time"
          hideLabel
        />
      </div>

      <Button
        type="submit"
        disabled={isSubmitting}
        isLoading={isPending}
        className="mt-2">
        {UPDATE}
      </Button>
    </form>
  );
};
