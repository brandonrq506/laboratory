import type { BaseEntity } from "@/types/core/base-entity";
import type { CategoryModel } from "@/features/categories/types/category";

export interface ActivityEditableColumns {
  category_id: number;
  name: string;
  exp_seconds: number;
  exp_seconds_options: number[];
}

export interface ActivityModel extends BaseEntity, ActivityEditableColumns {
  user_id: number;
}

export type ActivityWithCategory = Omit<ActivityModel, "category_id"> & {
  category: CategoryModel;
};

export type ActivityPostPayload = ActivityEditableColumns;

export type ActivityPatchPayload = Partial<ActivityEditableColumns>;
