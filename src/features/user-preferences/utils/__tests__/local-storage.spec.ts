import {
  getPreferencesFromLocalStorage,
  savePreferencesToLocalStorage,
} from "../local-storage";
import type { UserPreference } from "../../types/user-preference";

import { USER_PREFERENCE_KEY } from "@/features/user-preferences/types/user-preference-keys";

describe("userPreferences localStorage utils", () => {
  // implementation constant
  const key = "preferences";
  const sample: UserPreference[] = [
    { preference_id: 1, key: USER_PREFERENCE_KEY.THEME, value: "dark" },
  ];

  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it("saves and retrieves preferences", () => {
    savePreferencesToLocalStorage(sample);
    const stored = localStorage.getItem(key);
    expect(stored).not.toBeNull();
    expect(JSON.parse(stored!)).toEqual(sample);
  });

  it("returns undefined when nothing stored", () => {
    expect(getPreferencesFromLocalStorage()).toBeUndefined();
  });

  it.each([
    ["a null entry", [null]],
    ["an entry missing its value", [{ preference_id: 1, key: "theme" }]],
    ["one bad entry among good ones", [...sample, { key: "theme" }]],
    ["something that is not a list", { theme: "dark" }],
  ])("returns undefined when storage holds %s", (_label, stored) => {
    localStorage.setItem(key, JSON.stringify(stored));

    expect(getPreferencesFromLocalStorage()).toBeUndefined();
  });

  it("swallows setItem errors and logs", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("fail");
    });
    savePreferencesToLocalStorage(sample);
    expect(spy).toHaveBeenCalledTimes(1);
  });

  it("swallows getItem errors and logs", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("fail");
    });
    expect(getPreferencesFromLocalStorage()).toBeUndefined();
    expect(spy).toHaveBeenCalledTimes(1);
  });
});
