import type { BaseEntity } from "@/types/core";
import type { CategoryModel } from "@/features/categories/types/category";

export interface ActivityEditableColumns {
  category_id: number;
  display_name: string;
  exp_seconds: number;
  max_seconds: number;
  name: string;
}

export interface ActivityModel extends BaseEntity, ActivityEditableColumns {
  user_id: number;
}

export type ActivityWithCategory = Omit<ActivityModel, "category_id"> & {
  category: CategoryModel;
};

export type ActivityPostPayload = ActivityEditableColumns;

export type ActivityPatchPayload = Partial<ActivityEditableColumns>;
