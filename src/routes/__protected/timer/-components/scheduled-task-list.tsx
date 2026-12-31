import { AddTasksLink } from "@/features/tasks/components/add-tasks-link";
import { Loading } from "@/components/core/loading/loading";
import { ScheduledItemCard } from "@/features/tasks/components/scheduled-item-card";
import { ScheduledItemCardOverlay } from "@/features/tasks/components/scheduled-item-card-overlay";
import { SectionHeaderWithAction } from "@/components/layout/headings/section-header-with-action";
import { SortableTaskList } from "@/features/tasks/components/sortable-task-list";
import { TaskErrorList } from "@/features/tasks/components/task-error-list";
import { TimerScheduledCardContent } from "@/features/tasks/components/timer-scheduled-card-content";

import { useScheduledListController } from "@/features/tasks/hooks/use-scheduled-list-controller";
import { useTimerScheduledListData } from "@/features/tasks/hooks/use-timer-scheduled-list-data";

export const ScheduledTaskList = () => {
  const source = useTimerScheduledListData();
  const list = useScheduledListController(source);

  if (source.isPending)
    return (
      <div>
        <SectionHeaderWithAction
          title="Scheduled Tasks"
          className="pr-2.5"
          action={<AddTasksLink />}
        />
        <Loading className="mx-auto my-10" sizeStyles="size-10" />
      </div>
    );

  if (source.isError) return <TaskErrorList refetch={source.refetch} />;

  return (
    <div>
      <SectionHeaderWithAction
        title="Scheduled Tasks"
        className="pr-2.5"
        action={<AddTasksLink />}
      />
      <SortableTaskList
        draggingId={list.draggingId}
        items={list.items}
        onDragStart={list.handleDragStart}
        onDragEnd={list.handleDragEnd}
        onDragCancel={list.handleDragCancel}
        renderItem={(item) => (
          <ScheduledItemCard item={item}>
            <TimerScheduledCardContent
              item={item}
              onToggleExpanded={list.toggleExpanded}
            />
          </ScheduledItemCard>
        )}
        renderOverlay={(item) => (
          <ScheduledItemCardOverlay item={item}>
            <TimerScheduledCardContent
              item={item}
              onToggleExpanded={list.toggleExpanded}
            />
          </ScheduledItemCardOverlay>
        )}
      />
    </div>
  );
};
