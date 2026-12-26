/** Converts how long an Activity takes between the API, in seconds, and its form. */
import { ACTIVITY_TIME, type ActivityFormValues } from "../types/activity-form";
import type {
  ActivityEditableColumns,
  ActivityWithCategory,
} from "../types/activity";
import { minutesInHour, secondsInMinute } from "date-fns/constants";
import { addDuration } from "./durations";
import { convertSecondsToHHandMM } from "./convert-seconds-to-hh-and-mm";
import { hasChangingTime } from "./has-changing-time";

type SameTimeFields = Pick<
  ActivityFormValues,
  "exp_time_hours" | "exp_time_minutes"
>;

export const minutesToSameTimeFields = (minutes: number): SameTimeFields => {
  const time = convertSecondsToHHandMM(minutes * secondsInMinute);

  return { exp_time_hours: time.hours, exp_time_minutes: time.minutes };
};

export const sameTimeFieldsToMinutes = ({
  exp_time_hours,
  exp_time_minutes,
}: SameTimeFields) => exp_time_hours * minutesInHour + exp_time_minutes;

export const getActivityTimeFormValues = (
  activity: ActivityWithCategory,
): Partial<ActivityFormValues> => {
  const { exp_seconds, exp_seconds_options } = activity;
  const usual = exp_seconds / secondsInMinute;
  const sameTimeFields = minutesToSameTimeFields(usual);

  if (!hasChangingTime(activity)) return sameTimeFields;

  return {
    ...sameTimeFields,
    activity_time: ACTIVITY_TIME.CHANGES,
    durations: {
      options: exp_seconds_options.map((seconds) => seconds / secondsInMinute),
      usual,
    },
  };
};

export const getActivityTimePayload = ({
  activity_time,
  durations,
  new_duration,
  ...sameTimeFields
}: ActivityFormValues): Pick<
  ActivityEditableColumns,
  "exp_seconds" | "exp_seconds_options"
> => {
  if (activity_time === ACTIVITY_TIME.SAME) {
    return {
      exp_seconds: sameTimeFieldsToMinutes(sameTimeFields) * secondsInMinute,
      exp_seconds_options: [],
    };
  }

  const { options, usual } =
    new_duration === null ? durations : addDuration(durations, new_duration);

  return {
    exp_seconds: usual * secondsInMinute,
    exp_seconds_options: options.map((minutes) => minutes * secondsInMinute),
  };
};
