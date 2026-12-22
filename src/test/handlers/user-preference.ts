import type { UserPreference } from "@/features/user-preferences/types/user-preference";
import { userPreferences } from "../store/user-preferences";

import { HttpResponse, http } from "msw";
import { apiRoutes } from "./api-routes";

export const mockUserPreferencesResponse = (preferences: UserPreference[]) =>
  HttpResponse.json(preferences);

export const userPreferenceHandlers = [
  http.get(apiRoutes.userPreferences, () =>
    mockUserPreferencesResponse(userPreferences),
  ),
];
