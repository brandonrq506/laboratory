import type { BaseEntity } from "@/types/core/base-entity";
import type { Colors } from "@/features/colors/types/color";

export interface CategoryModel extends BaseEntity {
  color: string;
  name: string;
  user_id: number;
}

export interface CategoryEditableColumns {
  color: Colors;
  name: string;
}

export type CategoryPostPayload = CategoryEditableColumns;

export type CategoryPatchPayload = Partial<CategoryEditableColumns>;
