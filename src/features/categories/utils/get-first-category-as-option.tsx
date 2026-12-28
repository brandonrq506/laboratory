import type { CategoryModel } from "../types/category";
import type { Option } from "@/types/core/option";

import { transformToOption } from "@/utils/transform-to-option";

export const getFirstCategoryAsOption = (
  categories: CategoryModel[],
): Option | null => {
  if (categories.length === 0) return null;

  return transformToOption(categories[0], "id", "name");
};
