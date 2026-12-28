import { SortableItemCardOverlay } from "@/components/core/dnd/sortable-item-card-overlay";

import { CARD_INDENT_CLASS } from "../constants/card-indent";

import type { ScheduledRenderItem } from "../types/scheduled-list";
import type { ScheduledTaskAPI } from "../types/task";

interface Props {
  item: ScheduledRenderItem<ScheduledTaskAPI>;
  children: React.ReactNode;
}

export const ScheduledItemCardOverlay = ({ item, children }: Props) => (
  <SortableItemCardOverlay className={CARD_INDENT_CLASS[item.kind]}>
    {children}
  </SortableItemCardOverlay>
);
