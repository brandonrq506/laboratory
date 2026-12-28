import type { BaseEntity } from "@/types/core/base-entity";
import type { ObjectValues } from "@/types/core/object-values";
import type { THEME } from "./theme";

export const USER_PREFERENCE_KEY = {
  SHOW_REMAINING_TIME: "show_remaining_time",
  SIDEBAR_OPEN: "sidebar_open",
  THEME: "theme",
} as const;

export type UserPreferenceKeys = ObjectValues<typeof USER_PREFERENCE_KEY>;

export interface UserPreference {
  preference_id: number;
  key: string;
  value: string;
}

export interface UserPreferenceModel extends BaseEntity {
  user_id: number;
  value: string;
  preference_id: number;
}

interface UserPreferenceValues {
  [USER_PREFERENCE_KEY.SHOW_REMAINING_TIME]: `${boolean}`;
  [USER_PREFERENCE_KEY.SIDEBAR_OPEN]: `${boolean}`;
  [USER_PREFERENCE_KEY.THEME]: THEME;
}

export type UserPreferenceUpdate = {
  [K in keyof UserPreferenceValues]: { key: K; value: UserPreferenceValues[K] };
}[keyof UserPreferenceValues];
