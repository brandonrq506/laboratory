import { act, render, screen } from "@testing-library/react";

import {
  NOTIFICATION_DURATION,
  NOTIFICATION_EXIT_DURATION,
} from "@/constants/durations";
import { NetworkBadge } from "./network-badge";

describe("NetworkBadge", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  it("dismisses a restored badge when reconnecting before the offline animation", () => {
    const animationFrames = new Map<number, FrameRequestCallback>();
    let nextAnimationFrameId = 0;

    vi.spyOn(window, "requestAnimationFrame").mockImplementation((callback) => {
      nextAnimationFrameId += 1;
      animationFrames.set(nextAnimationFrameId, callback);
      return nextAnimationFrameId;
    });
    vi.spyOn(window, "cancelAnimationFrame").mockImplementation((id) => {
      animationFrames.delete(id);
    });

    render(<NetworkBadge />);

    const onLine = vi.spyOn(navigator, "onLine", "get").mockReturnValue(false);
    act(() => window.dispatchEvent(new Event("offline")));
    onLine.mockReturnValue(true);
    act(() => window.dispatchEvent(new Event("online")));

    act(() => {
      animationFrames.forEach((callback) => callback(performance.now()));
    });

    expect(screen.getByText("Connection Restored")).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(
        NOTIFICATION_DURATION + NOTIFICATION_EXIT_DURATION,
      );
    });

    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });
});
