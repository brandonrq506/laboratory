import type { BaseEntity } from "@/types/core/base-entity";
import { TaskEmptyList } from "./task-empty-list";

type Props<T> = {
  tasks: T[];
  renderItem: (item: T) => React.ReactNode;
};

export const TaskList = <T extends BaseEntity>({
  tasks,
  renderItem,
}: Props<T>) => {
  return (
    <ul className="space-y-3">
      {tasks.map((task) => (
        <li key={task.id}>{renderItem(task)}</li>
      ))}

      {tasks.length === 0 && <TaskEmptyList />}
    </ul>
  );
};
