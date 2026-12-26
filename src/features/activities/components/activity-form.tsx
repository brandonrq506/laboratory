import { FormProvider, useForm } from "react-hook-form";

import { ActivityDurationFields } from "./activity-duration-fields";
import type { ActivityFormValues } from "../types/activity-form";
import { Button } from "@/components/core";
import { CategorySelect } from "@/features/categories/components";
import { TextInput } from "@/components/form";

const defaultActivity: ActivityFormValues = {
  category_id: null,
  display_name: "",
  exp_time_hours: 0,
  exp_time_minutes: 0,
};

type Props = {
  initialValues?: Partial<ActivityFormValues>;
  onSubmit: (data: ActivityFormValues) => void;
  submitButtonText: string;
};

export const ActivityForm = ({
  initialValues,
  onSubmit,
  submitButtonText,
}: Props) => {
  const methods = useForm<ActivityFormValues>({
    values: { ...defaultActivity, ...initialValues },
  });
  const {
    control,
    formState: { errors, isSubmitting },
    register,
  } = methods;

  return (
    <FormProvider {...methods}>
      <form onSubmit={methods.handleSubmit(onSubmit)}>
        <div className="grid gap-2 sm:grid-cols-2 sm:gap-4">
          <TextInput
            autoFocus
            showAsterisk
            className="sm:col-span-2"
            label="Name"
            placeholder="Shower"
            error={errors.display_name?.message}
            registration={register("display_name", {
              validate: (name) => Boolean(name.trim()) || "Name is required",
            })}
          />

          <CategorySelect
            control={control}
            name="category_id"
            rules={{ required: "A category must be selected" }}
          />

          <ActivityDurationFields />
        </div>

        <div className="mt-2 flex justify-center">
          <Button type="submit" isLoading={isSubmitting}>
            {submitButtonText}
          </Button>
        </div>
      </form>
    </FormProvider>
  );
};
