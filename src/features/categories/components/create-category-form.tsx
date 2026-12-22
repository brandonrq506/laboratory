import { useCreateCategory } from "../api/tanstack/use-create-category";
import { useNavigate } from "@tanstack/react-router";

import { CategoryForm } from "./category-form";
import type { CategoryFormValues } from "../types/category-form";

import { ADD } from "@/constants/actions";
import { CATEGORY } from "@/constants/entities";

type Props = {
  initialValues?: Partial<CategoryFormValues>;
};

export const CreateCategoryForm = ({ initialValues }: Props) => {
  const navigate = useNavigate();
  const { mutateAsync } = useCreateCategory();

  const onSubmit = async (data: CategoryFormValues) => {
    const { name, color } = data;

    await mutateAsync({ name, color });
    navigate({ to: "/settings/categories" });
  };

  return (
    <CategoryForm
      submitButtonText={`${ADD} ${CATEGORY}`}
      initialValues={initialValues}
      onSubmit={onSubmit}
    />
  );
};
