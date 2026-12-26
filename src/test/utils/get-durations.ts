import { screen, within } from "@testing-library/react";

export const getDurations = (activityName: string) =>
  within(screen.getByRole("group", { name: `${activityName} durations` }));
