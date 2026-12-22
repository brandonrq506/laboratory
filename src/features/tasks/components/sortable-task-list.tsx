import {
  DndContext,
  type DragCancelEvent,
  type DragEndEvent,
  DragOverlay,
  type DragStartEvent,
  KeyboardSensor,
  MouseSensor,
  TouchSensor,
  closestCenter,
  defaultDropAnimationSideEffects,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import { Fragment, useState } from "react";

import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import {
  TOUCH_ACTIVATION_DELAY,
  TOUCH_ACTIVATION_TOLERANCE,
} from "@/constants/dnd";
import {
  restrictToParentElement,
  restrictToVerticalAxis,
} from "@dnd-kit/modifiers";
import { TaskEmptyList } from "./task-empty-list";

import type { OnDragEndArgs, SortableListItem } from "../types/scheduled-list";

const DROP_ANIMATION = {
  duration: 150,
  easing: "ease-out",
  sideEffects: defaultDropAnimationSideEffects({
    styles: { active: { opacity: "0.4" } },
  }),
};

interface Props<T extends SortableListItem> {
  items: T[];
  renderItem: (item: T) => React.ReactNode;
  renderOverlay: (item: T) => React.ReactNode;
  onDragStart: (id: T["id"]) => void;
  onDragEnd: (args: OnDragEndArgs<T>) => void;
  onDragCancel: (id: T["id"]) => void;
}

export const SortableTaskList = <T extends SortableListItem>({
  items,
  renderItem,
  renderOverlay,
  onDragStart,
  onDragEnd,
  onDragCancel,
}: Props<T>) => {
  const [activeId, setActiveId] = useState<T["id"] | null>(null);

  const sensors = useSensors(
    useSensor(MouseSensor),
    useSensor(TouchSensor, {
      // Add a small delay to prevent accidental drags
      activationConstraint: {
        delay: TOUCH_ACTIVATION_DELAY,
        tolerance: TOUCH_ACTIVATION_TOLERANCE,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id);
    onDragStart(event.active.id);
  };

  const handleDragCancel = (event: DragCancelEvent) => {
    setActiveId(null);
    onDragCancel(event.active.id);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    setActiveId(null);
    const { active, over } = event;

    if (!over) {
      onDragCancel(active.id);
      return;
    }
    if (active.id === over.id) {
      onDragCancel(active.id);
      return;
    }

    const oldIndex = items.findIndex((item) => item.id === active.id);
    const newIndex = items.findIndex((item) => item.id === over.id);

    if (oldIndex === -1 || newIndex === -1) {
      onDragCancel(active.id);
      return;
    }

    const newItems = arrayMove(items, oldIndex, newIndex);

    const prevItemId = newItems[newIndex - 1]?.id ?? null;
    const nextItemId = newItems[newIndex + 1]?.id ?? null;

    onDragEnd({
      itemId: active.id,
      prevItemId,
      nextItemId,
      items: newItems,
    });
  };

  if (items.length === 0) return <TaskEmptyList />;

  const activeItem =
    activeId === null ? null : items.find((item) => item.id === activeId);

  return (
    <div className="space-y-3">
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
        onDragCancel={handleDragCancel}
        modifiers={[restrictToVerticalAxis, restrictToParentElement]}>
        <SortableContext
          items={items.map((item) => item.id)}
          strategy={verticalListSortingStrategy}>
          {items.map((item) => (
            <Fragment key={item.id}>{renderItem(item)}</Fragment>
          ))}
        </SortableContext>
        <DragOverlay dropAnimation={DROP_ANIMATION}>
          {activeItem ? renderOverlay(activeItem) : null}
        </DragOverlay>
      </DndContext>
    </div>
  );
};
