import { act, renderHook } from "@testing-library/react";
import { useOnlineStatus } from "../use-online-status";

describe("useOnlineStatus", () => {
  it("follows the device going offline and back online", () => {
    const { result } = renderHook(() => useOnlineStatus());
    expect(result.current).toBe(true);

    const onLine = vi.spyOn(navigator, "onLine", "get").mockReturnValue(false);
    act(() => {
      window.dispatchEvent(new Event("offline"));
    });
    expect(result.current).toBe(false);

    onLine.mockReturnValue(true);
    act(() => {
      window.dispatchEvent(new Event("online"));
    });
    expect(result.current).toBe(true);
  });

  it("starts offline when the device is already offline", () => {
    const onLine = vi.spyOn(navigator, "onLine", "get").mockReturnValue(false);

    const { result } = renderHook(() => useOnlineStatus());

    expect(result.current).toBe(false);
    onLine.mockRestore();
  });
});
