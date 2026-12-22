import { activityHandlers } from "./activity";
import { authHandlers } from "./auth";
import { categoryHandlers } from "./category";
import { dayWindowHandlers } from "./day-window";
import { routineHandlers } from "./routine";
import { routineItemHandlers } from "./routine-item";
import { taskHandlers } from "./task";
import { userHandlers } from "./user";
import { userPreferenceHandlers } from "./user-preference";

export const handlers = [
  ...activityHandlers,
  ...routineItemHandlers,
  ...categoryHandlers,
  ...authHandlers,
  ...dayWindowHandlers,
  ...routineHandlers,
  ...userHandlers,
  ...taskHandlers,
  ...userPreferenceHandlers,
];
