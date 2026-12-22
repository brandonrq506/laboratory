import type { THEME } from "./theme";
import type { USER_PREFERENCE_KEY } from "./user-preference-keys";

interface UserPreferenceValues {
  [USER_PREFERENCE_KEY.SHOW_REMAINING_TIME]: `${boolean}`;
  [USER_PREFERENCE_KEY.SIDEBAR_OPEN]: `${boolean}`;
  [USER_PREFERENCE_KEY.THEME]: THEME;
}

export type UserPreferenceUpdate = {
  [K in keyof UserPreferenceValues]: { key: K; value: UserPreferenceValues[K] };
}[keyof UserPreferenceValues];
