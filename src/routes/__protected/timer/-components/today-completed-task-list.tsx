import { useSuspenseQuery } from "@tanstack/react-query";

import { CompletedTask } from "@/features/tasks/components/completed-task";
import { Link } from "@tanstack/react-router";
import { PerformanceSummaryCard } from "@/features/tasks/components/performance-summary-card";
import { PlusIcon } from "@heroicons/react/24/solid";
import { SectionHeaderWithAction } from "@/components/layout/headings/section-header-with-action";
import { TaskErrorList } from "@/features/tasks/components/task-error-list";
import { TaskList } from "@/features/tasks/components/task-list";
import { todayCompletedTasksQueryOptions } from "@/features/tasks/api/queries";

export const TodayCompletedTaskList = () => {
  const { data, isError, refetch } = useSuspenseQuery(
    todayCompletedTasksQueryOptions(),
  );

  if (isError) return <TaskErrorList refetch={refetch} />;

  return (
    <div>
      <SectionHeaderWithAction
        title="Today's Completed Tasks"
        className="pr-2.5"
        action={
          <Link to="/timer/new">
            <span className="sr-only">Add Task</span>
            <PlusIcon className="text-primary-text size-5" aria-hidden />
          </Link>
        }
      />
      <div className="space-y-3">
        <PerformanceSummaryCard tasks={data} />
        <TaskList
          tasks={data}
          renderItem={(task, askToDelete) => (
            <CompletedTask
              key={task.id}
              onAskToDelete={askToDelete}
              task={task}
              linkProps={{
                to: "/timer/$taskId/edit",
                params: { taskId: task.id },
              }}
            />
          )}
        />
      </div>
    </div>
  );
};
