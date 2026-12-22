import type { ObjectValues } from "@/types/core";
import type { ScheduledTaskAPI } from "./task";
import type { scheduledListQueryOptions } from "../api/queries";

export const CARD_TYPE = {
  TASK: "task",
  WRAP: "wrap",
  EXPANDED_CHILD: "expanded-child",
} as const;

export type CardType = ObjectValues<typeof CARD_TYPE>;

type PREFIX = "wrap:";
export type WrapCardSortableId = `${PREFIX}${number}`;

export interface PlainScheduledCard<T extends ScheduledTaskAPI> {
  id: number;
  kind: typeof CARD_TYPE.TASK;
  task: T;
}

export interface WrappedRoutineCard<T extends ScheduledTaskAPI> {
  id: WrapCardSortableId;
  absorbed_task_ids: number[];
  absorbed_tasks: T[];
  kind: typeof CARD_TYPE.WRAP;
  member_ids: number[];
  routine_application_id: number;
  routine_name: string;
  total_seconds: number;
}

/**
 * Render-time wrap. `expanded` is resolved by the projection: user-expanded
 * AND not the card currently being dragged.
 */
export interface WrappedRoutineRenderCard<
  T extends ScheduledTaskAPI,
> extends WrappedRoutineCard<T> {
  expanded: boolean;
}

export interface ExpandedChildCard<T extends ScheduledTaskAPI> {
  id: number;
  kind: typeof CARD_TYPE.EXPANDED_CHILD;
  task: T;
}

export type ScheduledGroupedItem<T extends ScheduledTaskAPI> =
  PlainScheduledCard<T> | WrappedRoutineCard<T>;

export type ScheduledRenderItem<T extends ScheduledTaskAPI> =
  PlainScheduledCard<T> | WrappedRoutineRenderCard<T> | ExpandedChildCard<T>;

export type ExpandedGroupMap = Map<number, true>;

/** A scheduled-tasks list sorted by position; the cache a list reads and its mutations write. */
export type ScheduledListQueryOptions = ReturnType<
  typeof scheduledListQueryOptions
>;

/** Pins an optimistic order over the server data; `null` releases the pin. */
export type SetTempItems = (next: ScheduledTaskAPI[] | null) => void;

export interface ScheduledListSource<T extends ScheduledTaskAPI> {
  /** The cache this list reads; every mutation on the list writes the same cache. */
  listQueryOptions: ScheduledListQueryOptions;
  /** Server-shaped tasks in the pinned (optimistic) order. What moves plan against and write. Never carries derived fields. */
  rawItems: readonly ScheduledTaskAPI[];
  /** The same tasks in the same order, in the shape the page renders (e.g. with EST on /timer). */
  displayTasks: readonly T[];
  setTempItems: SetTempItems;
}

export type SortableId = number | WrapCardSortableId;

export interface SortableListItem {
  id: string | number;
}

export interface OnDragEndArgs<T extends SortableListItem> {
  itemId: T["id"];
  prevItemId: T["id"] | null;
  nextItemId: T["id"] | null;
  items: T[];
}
