import { useQuery } from "@tanstack/react-query";

import type { UserPreferenceKeys } from "../types/user-preference-keys";
import { matchUserPreference } from "../utils/match-user-preference";
import { userPreferencesOptions } from "../api/queries";

export function useUserPreference(preferenceKey: UserPreferenceKeys) {
  const { data } = useQuery(userPreferencesOptions());

  if (!data) return undefined;

  return matchUserPreference(data, preferenceKey);
}
