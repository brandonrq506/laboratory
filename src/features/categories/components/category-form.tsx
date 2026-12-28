import { useForm } from "react-hook-form";

import { Button } from "@/components/core/button/button";
import { CategoryFormTaskExample } from "./category-form-task-example";
import type { CategoryFormValues } from "../types/category-form";
import { ColorSelect } from "@/features/colors/components/color-select";
import { TextInput } from "@/components/form/text-input/text-input";

import { COLOR_NAME } from "@/features/colors/types/color";

type Props = {
  initialValues?: Partial<CategoryFormValues>;
  onSubmit: (data: CategoryFormValues) => void;
  submitButtonText: string;
};

export const CategoryForm = ({
  initialValues,
  onSubmit,
  submitButtonText,
}: Props) => {
  const { control, formState, handleSubmit, register } =
    useForm<CategoryFormValues>({
      values: { name: "", color: COLOR_NAME.WHITE, ...initialValues },
    });

  const { errors, isDirty, isSubmitting } = formState;

  return (
    <form onSubmit={handleSubmit((data) => onSubmit(data))}>
      <div className="grid gap-2 sm:grid-cols-2 sm:gap-4">
        <TextInput
          showAsterisk
          label="Name"
          placeholder="Productive"
          error={errors.name?.message}
          registration={register("name", {
            required: "Name is required",
          })}
        />
        <ColorSelect control={control} name="color" />
      </div>

      <div className="bg-surface-hover my-4 rounded-md p-2">
        <CategoryFormTaskExample control={control} />
      </div>

      <div className="mt-2 flex justify-center">
        <Button type="submit" isLoading={isSubmitting} disabled={!isDirty}>
          {submitButtonText}
        </Button>
      </div>
    </form>
  );
};
