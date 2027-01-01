import { Link, getRouteApi } from "@tanstack/react-router";
import { DeleteTaskButton } from "./delete-task-button";
import { Fragment } from "react/jsx-runtime";
import { ScheduledTaskSummary } from "./scheduled-task-summary";

import type { ScheduledTaskPreview } from "../types/task";

const routeApi = getRouteApi("/__protected/scheduled");

type Props = {
  onAskToDelete: (taskId: number) => void;
  task: ScheduledTaskPreview;
};

export const FutureScheduledTaskContent = ({ onAskToDelete, task }: Props) => {
  const { date } = routeApi.useSearch();

  return (
    <Fragment>
      <Link
        className="min-w-0 grow"
        to="/scheduled/$taskId"
        params={{ taskId: task.id }}
        search={{ date }}>
        <ScheduledTaskSummary task={task} />
      </Link>
      <DeleteTaskButton onClick={() => onAskToDelete(task.id)} />
    </Fragment>
  );
};
