import { act, renderHook } from "@testing-library/react";
import { useAreaAboveKeyboard } from "../use-area-above-keyboard";

const stubVisibleArea = (height: number, offsetTop = 0) => {
  const viewport = Object.assign(new EventTarget(), { height, offsetTop });
  vi.stubGlobal("innerHeight", 800);
  vi.stubGlobal("visualViewport", viewport);

  return viewport;
};

describe("useAreaAboveKeyboard", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("follows the visible area while the keyboard is open", () => {
    const viewport = stubVisibleArea(800);
    const { result } = renderHook(() => useAreaAboveKeyboard());

    expect(result.current).toBeUndefined();

    act(() => {
      Object.assign(viewport, { height: 450, offsetTop: 20 });
      viewport.dispatchEvent(new Event("resize"));
    });

    expect(result.current).toEqual({ height: 450, top: 20 });

    act(() => {
      Object.assign(viewport, { height: 800 });
      viewport.dispatchEvent(new Event("resize"));
    });

    expect(result.current).toBeUndefined();
  });
});
