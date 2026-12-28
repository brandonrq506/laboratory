import { FormProvider, useForm } from "react-hook-form";

import { ACTIVITY_TIME, type ActivityFormValues } from "../types/activity-form";
import { ActivityTimeFields } from "./activity-time-fields";
import { Button } from "@/components/core/button/button";
import { CategorySelect } from "@/features/categories/components/category-select";
import { SUGGESTED_DURATIONS } from "../utils/durations";
import { TextInput } from "@/components/form/text-input/text-input";

const defaultActivity: ActivityFormValues = {
  activity_time: ACTIVITY_TIME.SAME,
  category_id: null,
  durations: SUGGESTED_DURATIONS,
  exp_time_hours: 0,
  exp_time_minutes: 0,
  name: "",
  new_duration: null,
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
      <form
        className="flex min-h-0 grow flex-col"
        onSubmit={methods.handleSubmit(onSubmit)}>
        <div className="grid grow content-start gap-4 overflow-y-auto overscroll-contain p-4 sm:grid-cols-2">
          <TextInput
            autoFocus
            showAsterisk
            label="Name"
            placeholder="Shower"
            error={errors.name?.message}
            registration={register("name", {
              validate: (name) => Boolean(name.trim()) || "Name is required",
            })}
          />

          <CategorySelect
            control={control}
            name="category_id"
            rules={{ required: "A category must be selected" }}
          />

          <ActivityTimeFields />
        </div>

        <div className="flex shrink-0 justify-end border-t px-4 py-3">
          <Button
            type="submit"
            size="lg"
            className="justify-center max-sm:h-11 max-sm:w-full"
            isLoading={isSubmitting}>
            {submitButtonText}
          </Button>
        </div>
      </form>
    </FormProvider>
  );
};
