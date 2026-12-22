import { USER_PREFERENCES_ENDPOINT, apiV1 } from "@/libs/axios";
import type {
  UserPreferenceModel,
  UserPreferenceUpdate,
} from "../../types/user-preference";

export const updateUserPreference = async ({
  key,
  value,
}: UserPreferenceUpdate) => {
  const URL = `${USER_PREFERENCES_ENDPOINT}/${key}`;

  const response = await apiV1.patch<UserPreferenceModel>(URL, { value });
  return response.data;
};
