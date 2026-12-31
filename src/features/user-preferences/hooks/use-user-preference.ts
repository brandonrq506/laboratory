import { useQuery } from "@tanstack/react-query";

import type { UserPreferenceKeys } from "../types/user-preference";
import { matchUserPreference } from "../utils/match-user-preference";
import { userPreferencesOptions } from "../api/queries";

export function useUserPreference(preferenceKey: UserPreferenceKeys) {
  const { data } = useQuery({
    ...userPreferencesOptions(),
    select: (preferences) => matchUserPreference(preferences, preferenceKey),
  });

  return data;
}
