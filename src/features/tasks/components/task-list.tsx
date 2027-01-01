import type { BaseEntity } from "@/types/core/base-entity";
import { DeleteTaskDialog } from "./delete-task-dialog";
import { TaskEmptyList } from "./task-empty-list";
import { useState } from "react";

type Props<T> = {
  tasks: T[];
  renderItem: (
    item: T,
    askToDelete: (taskId: number) => void,
  ) => React.ReactNode;
};

export const TaskList = <T extends BaseEntity>({
  tasks,
  renderItem,
}: Props<T>) => {
  const [taskIdToDelete, setTaskIdToDelete] = useState<number | null>(null);

  return (
    <>
      <ul className="space-y-3">
        {tasks.map((task) => (
          <li key={task.id}>{renderItem(task, setTaskIdToDelete)}</li>
        ))}

        {tasks.length === 0 && <TaskEmptyList />}
      </ul>

      <DeleteTaskDialog
        onClose={() => setTaskIdToDelete(null)}
        taskId={taskIdToDelete}
      />
    </>
  );
};
