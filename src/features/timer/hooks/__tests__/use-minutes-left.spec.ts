import { act, renderHook } from "@testing-library/react";
import { addSeconds, parseISO } from "date-fns";
import { inProgressTasks } from "@/test/store/tasks";
import { useMinutesLeft } from "../use-minutes-left";

const START_TIME = "2030-01-15T14:00:00.000Z";
const HALF_HOUR = 1800;

const at = (seconds: number) => addSeconds(parseISO(START_TIME), seconds);

const renderMinutesLeft = (secondsSinceStart: number) => {
  vi.setSystemTime(at(secondsSinceStart));
  const onRender = vi.fn();
  const onTimeUp = vi.fn();

  const { result, rerender, unmount } = renderHook(
    (expected_seconds: number) => {
      onRender();
      return useMinutesLeft(
        { ...inProgressTasks[0], start_time: START_TIME, expected_seconds },
        { onTimeUp },
      );
    },
    { initialProps: HALF_HOUR },
  );

  return { result, rerender, unmount, onRender, onTimeUp };
};

const passSeconds = (seconds: number) =>
  act(() => vi.advanceTimersByTime(seconds * 1000));

describe("useMinutesLeft", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("rounds the time left up, and changes on the minute", () => {
    const { result } = renderMinutesLeft(10);
    expect(result.current).toBe(30);

    passSeconds(49);
    expect(result.current).toBe(30);

    passSeconds(1);
    expect(result.current).toBe(29);
  });

  it("renders once a minute", () => {
    const { onRender } = renderMinutesLeft(0);
    onRender.mockClear();

    for (let second = 0; second < 3 * 60; second += 1) passSeconds(1);

    expect(onRender).toHaveBeenCalledTimes(3);
  });

  it("shows the last minute as 1, then rounds the time over down", () => {
    const { result } = renderMinutesLeft(HALF_HOUR - 1);
    expect(result.current).toBe(1);

    passSeconds(1);
    expect(result.current).toBe(0);

    passSeconds(59);
    expect(result.current).toBe(0);

    passSeconds(1);
    expect(result.current).toBe(-1);
  });

  it("is right when the user comes back after the phone paused the page", () => {
    const { result } = renderMinutesLeft(0);

    vi.setSystemTime(at(10 * 60));
    act(() => {
      document.dispatchEvent(new Event("visibilitychange"));
    });

    expect(result.current).toBe(20);
  });

  it("follows a changed expected time", () => {
    const { result, rerender } = renderMinutesLeft(0);

    rerender(HALF_HOUR + 5 * 60);

    expect(result.current).toBe(35);
  });

  it("stops counting when it is no longer shown", () => {
    const { unmount } = renderMinutesLeft(0);

    unmount();

    expect(vi.getTimerCount()).toBe(0);
  });

  it("tells once that time is up, as it happens", () => {
    const { onTimeUp } = renderMinutesLeft(HALF_HOUR - 90);

    passSeconds(89);
    expect(onTimeUp).not.toHaveBeenCalled();

    passSeconds(1);
    expect(onTimeUp).toHaveBeenCalledTimes(1);

    passSeconds(5 * 60);
    expect(onTimeUp).toHaveBeenCalledTimes(1);
  });

  it("doesn't tell it for a task that was already late", () => {
    const { onTimeUp } = renderMinutesLeft(HALF_HOUR);

    passSeconds(2 * 60);

    expect(onTimeUp).not.toHaveBeenCalled();
  });

  it("doesn't tell it to a user who comes back moments after", () => {
    const { onTimeUp, result } = renderMinutesLeft(0);

    vi.setSystemTime(at(HALF_HOUR + 2));
    act(() => {
      document.dispatchEvent(new Event("visibilitychange"));
    });

    expect(result.current).toBe(0);
    expect(onTimeUp).not.toHaveBeenCalled();
  });

  it("doesn't tell it while the page is hidden", () => {
    const visibility = vi
      .spyOn(document, "visibilityState", "get")
      .mockReturnValue("hidden");
    const { onTimeUp } = renderMinutesLeft(HALF_HOUR - 10);

    passSeconds(20);

    expect(onTimeUp).not.toHaveBeenCalled();
    visibility.mockRestore();
  });

  it("tells it at the new end when the expected time changes", () => {
    const { onTimeUp, rerender } = renderMinutesLeft(HALF_HOUR - 10);

    rerender(HALF_HOUR + 5 * 60);
    passSeconds(10);
    expect(onTimeUp).not.toHaveBeenCalled();

    passSeconds(5 * 60);
    expect(onTimeUp).toHaveBeenCalledTimes(1);
  });
});
