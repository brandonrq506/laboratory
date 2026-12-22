import { Bars3Icon } from "@heroicons/react/24/outline";
import { IconButton } from "@/components/core/button/icon-button";

/**
 * Presentational twin of <DragHandle> for the drag-overlay clone. The overlay
 * is an inert snapshot that follows the cursor (see <SortableItemCardOverlay>),
 * so this handle carries no sortable bindings; the overlay's `inert` container
 * hides it from assistive tech — it only mirrors the handle's look in its
 * "grabbed" state.
 */
export const DragHandleOverlay = () => {
  return (
    <IconButton className="rounded-lg">
      <Bars3Icon className="text-foreground-muted size-5 cursor-grabbing" />
    </IconButton>
  );
};
