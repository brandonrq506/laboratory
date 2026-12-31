import { parseThemePreference, resolveTheme } from "../utils/theme";
import { USER_PREFERENCE_KEY } from "../types/user-preference";
import { useQuery } from "@tanstack/react-query";
import { useSystemPrefersDark } from "./use-system-prefers-dark";
import { userPreferencesOptions } from "../api/queries";

/**
 * Derives the theme from the preferences cache and the device appearance.
 * The query is not enabled here so unauthenticated screens still read the
 * cached value without requesting preferences.
 */
export const useThemePreference = () => {
  const { data: savedTheme } = useQuery({
    ...userPreferencesOptions(),
    enabled: false,
    select: (preferences) =>
      preferences.find((pref) => pref.key === USER_PREFERENCE_KEY.THEME)?.value,
  });
  const systemPrefersDark = useSystemPrefersDark();

  const preference = parseThemePreference(savedTheme);

  return { preference, resolved: resolveTheme(preference, systemPrefersDark) };
};
