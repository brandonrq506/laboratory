import { useForm } from "react-hook-form";

import { Button } from "@/components/core";
import { CategoryFormTaskExample } from "./category-form-task-example";
import { ColorSelect } from "@/features/colors/components";
import type { EditForm } from "../types/edit-form";
import { TextInput } from "@/components/form";

import { COLOR_NAME } from "@/features/colors/types/colors";

type Props = {
  initialValues?: Partial<EditForm>;
  onSubmit: (data: EditForm) => void;
  submitButtonText: string;
};

export const CategoryForm = ({
  initialValues,
  onSubmit,
  submitButtonText,
}: Props) => {
  const { control, formState, handleSubmit, register } = useForm<EditForm>({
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
