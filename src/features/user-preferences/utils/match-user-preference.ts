import type { UserPreference } from "../types/user-preference";
import type { UserPreferenceKeys } from "../types/user-preference-keys";

export function matchUserPreference(
  userPreferences: UserPreference[],
  key: UserPreferenceKeys,
) {
  const match = userPreferences.find((preference) => preference.key === key);

  if (!match)
    console.error(`No match found for: ${key} but should always have a match`);

  return match;
}
