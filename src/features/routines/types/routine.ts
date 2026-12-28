import type { BaseEntity } from "@/types/core/base-entity";
import type { InsertMode } from "@/features/tasks/types/task";

type Digit = "0" | "1" | "2" | "3" | "4" | "5" | "6" | "7" | "8" | "9";
type Hour = `${"0" | "1"}${Digit}` | `2${"0" | "1" | "2" | "3"}`;
type Minute = `${"0" | "1" | "2" | "3" | "4" | "5"}${Digit}`;

export type WallClockTime = `${Hour}:${Minute}`;

export interface RoutineEditableColumns {
  name: string;
  start_time: WallClockTime | null;
}

export interface RoutineModel extends BaseEntity, RoutineEditableColumns {
  hidden_at: string | null;
  user_id: number;
}

export const ROUTINE_ITEM_TYPE = {
  ACTIVITY: "activity",
  ROUTINE: "routine",
} as const;

export interface ActivityRoutineItem {
  id: number;
  type: typeof ROUTINE_ITEM_TYPE.ACTIVITY;
  item_name: string;
  item_exp_seconds: number;
  category_name: string;
  category_color: string;
  position: number;
}

export interface NestedRoutineItem {
  id: number;
  type: typeof ROUTINE_ITEM_TYPE.ROUTINE;
  item_name: string;
  item_exp_seconds: number;
  category_name: null;
  category_color: null;
  position: number;
}

export type RoutineItem = ActivityRoutineItem | NestedRoutineItem;

export type RoutineItemWithExpectedStartTime = RoutineItem & {
  expected_start_time: Date;
};

export interface RoutineWithItems extends RoutineModel {
  parent_routines: Pick<RoutineModel, "id" | "name">[];
  routine_items: RoutineItem[];
}

export interface RoutineNestableCandidate {
  id: number;
  name: string;
}

interface BaseCreateRoutineItemPayload {
  expectedSeconds?: number;
  insertMode: InsertMode;
  routineId: number;
}

interface CreateRoutineActivityPayload extends BaseCreateRoutineItemPayload {
  activityId: number;
  nestedRoutineId?: never;
}

interface CreateNestedRoutineItemPayload extends BaseCreateRoutineItemPayload {
  nestedRoutineId: number;
  activityId?: never;
}

export type CreateRoutineItemPayload =
  CreateRoutineActivityPayload | CreateNestedRoutineItemPayload;
