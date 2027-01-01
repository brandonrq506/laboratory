import { Fragment } from "react/jsx-runtime";
import { Link } from "@tanstack/react-router";
import { QuickDeleteTask } from "./quick-delete-task";
import { ScheduledTaskActionBtn } from "./scheduled-task-action-btn";
import { ScheduledTaskSummary } from "./scheduled-task-summary";
import type { ScheduledTaskWithEST } from "../types/task";

type Props = {
  task: ScheduledTaskWithEST;
};

export const TimerScheduledTaskContent = ({ task }: Props) => {
  return (
    <Fragment>
      <Link
        className="min-w-0 grow"
        from="/timer"
        to="$taskId/edit"
        params={{ taskId: task.id }}>
        <ScheduledTaskSummary task={task} />
      </Link>
      <QuickDeleteTask taskId={task.id} />
      <ScheduledTaskActionBtn taskId={task.id} />
    </Fragment>
  );
};
