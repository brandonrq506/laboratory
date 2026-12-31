import { DeleteTaskDialog } from "@/features/tasks/components/delete-task-dialog";
import { FutureScheduledCardContent } from "@/features/tasks/components/future-scheduled-card-content";
import { Loading } from "@/components/core/loading/loading";
import { ScheduledItemCard } from "@/features/tasks/components/scheduled-item-card";
import { ScheduledItemCardOverlay } from "@/features/tasks/components/scheduled-item-card-overlay";
import { SortableTaskList } from "@/features/tasks/components/sortable-task-list";
import { TaskErrorList } from "@/features/tasks/components/task-error-list";

import { useFutureScheduledListData } from "@/features/tasks/hooks/use-future-scheduled-list-data";
import { useScheduledListController } from "@/features/tasks/hooks/use-scheduled-list-controller";
import { useState } from "react";

interface Props {
  startTime: string;
}

export const FutureScheduledTaskList = ({ startTime }: Props) => {
  const source = useFutureScheduledListData(startTime);
  const list = useScheduledListController(source);
  const [taskIdToDelete, setTaskIdToDelete] = useState<number | null>(null);

  if (source.isPending) {
    return <Loading className="mx-auto my-10" sizeStyles="size-10" />;
  }

  if (source.isError) return <TaskErrorList refetch={source.refetch} />;

  return (
    <>
      <SortableTaskList
        draggingId={list.draggingId}
        items={list.items}
        onDragStart={list.handleDragStart}
        onDragEnd={list.handleDragEnd}
        onDragCancel={list.handleDragCancel}
        renderItem={(item) => (
          <ScheduledItemCard item={item}>
            <FutureScheduledCardContent
              item={item}
              onAskToDelete={setTaskIdToDelete}
              onToggleExpanded={list.toggleExpanded}
            />
          </ScheduledItemCard>
        )}
        renderOverlay={(item) => (
          <ScheduledItemCardOverlay item={item}>
            <FutureScheduledCardContent
              item={item}
              onAskToDelete={setTaskIdToDelete}
              onToggleExpanded={list.toggleExpanded}
            />
          </ScheduledItemCardOverlay>
        )}
      />

      <DeleteTaskDialog
        onClose={() => setTaskIdToDelete(null)}
        taskId={taskIdToDelete}
      />
    </>
  );
};
