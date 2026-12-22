import { Link, getRouteApi } from "@tanstack/react-router";
import { DeleteTask } from "./delete-task";
import { Fragment } from "react/jsx-runtime";
import { ScheduledTaskSummary } from "./scheduled-task-summary";

import type { ScheduledTaskPreview } from "../types/task";

const routeApi = getRouteApi("/__protected/scheduled");

type Props = {
  task: ScheduledTaskPreview;
};

export const FutureScheduledTaskContent = ({ task }: Props) => {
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
      <DeleteTask taskId={task.id} />
    </Fragment>
  );
};
