interface AddTasksSearch {
  newActivity?: string;
}

export const validateAddTasksSearch = ({
  newActivity,
}: Record<string, unknown>): AddTasksSearch => ({
  newActivity: typeof newActivity === "string" ? newActivity : undefined,
});
