import type { UserPreference } from "../types/user-preference";

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

export const isUserPreference = (entry: unknown): entry is UserPreference =>
  isRecord(entry) &&
  typeof entry.preference_id === "number" &&
  typeof entry.key === "string" &&
  typeof entry.value === "string";
