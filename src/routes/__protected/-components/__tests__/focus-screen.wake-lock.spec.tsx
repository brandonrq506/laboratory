import { screen, waitFor } from "@/test/test-utils";
import { createDeferred } from "@/test/utils/create-deferred";
import { openFocusScreen } from "@/test/utils/open-focus-screen";

vi.mock("@/libs/tanstack-devtools", () => ({
  TanStackDevtoolsWrapper: () => null,
}));

const createLock = () => ({ release: vi.fn(() => Promise.resolve()) });

const requestLock = vi.fn<() => Promise<ReturnType<typeof createLock>>>();

beforeEach(() => {
  requestLock.mockReset();
  Object.defineProperty(navigator, "wakeLock", {
    configurable: true,
    value: { request: requestLock },
  });
  vi.spyOn(window, "scrollTo").mockImplementation(() => {});
});

afterEach(() => {
  Reflect.deleteProperty(navigator, "wakeLock");
  vi.restoreAllMocks();
});

const changeVisibility = (visibility: DocumentVisibilityState) => {
  vi.spyOn(document, "visibilityState", "get").mockReturnValue(visibility);
  document.dispatchEvent(new Event("visibilitychange"));
};

const leave = async (
  user: Awaited<ReturnType<typeof openFocusScreen>>["user"],
) => {
  await user.click(await screen.findByRole("button", { name: "Close" }));
  await screen.findByRole("heading", { name: "Scheduled Tasks" });
};

describe("Keeping the screen on", () => {
  it("lasts from opening the Focus Screen until leaving it", async () => {
    const lock = createLock();
    requestLock.mockResolvedValue(lock);

    const { user } = await openFocusScreen();
    await waitFor(() => expect(requestLock).toHaveBeenCalledWith("screen"));
    expect(lock.release).not.toHaveBeenCalled();

    await leave(user);

    await waitFor(() => expect(lock.release).toHaveBeenCalled());
  });

  it("asks again when the user comes back from another app", async () => {
    const locks = [createLock(), createLock()];
    requestLock.mockResolvedValueOnce(locks[0]).mockResolvedValueOnce(locks[1]);
    const { user } = await openFocusScreen();
    await waitFor(() => expect(requestLock).toHaveBeenCalledTimes(1));

    changeVisibility("hidden");
    expect(requestLock).toHaveBeenCalledTimes(1);
    changeVisibility("visible");
    expect(requestLock).toHaveBeenCalledTimes(2);

    await leave(user);
    await waitFor(() => expect(locks[1].release).toHaveBeenCalled());

    changeVisibility("visible");
    expect(requestLock).toHaveBeenCalledTimes(2);
  });

  it("releases a lock that arrives after the user left", async () => {
    const lock = createLock();
    const answer = createDeferred<typeof lock>();
    requestLock.mockReturnValue(answer.promise);
    const { user } = await openFocusScreen();

    await leave(user);
    answer.resolve(lock);

    await waitFor(() => expect(lock.release).toHaveBeenCalled());
  });

  it("still shows the time when the phone refuses", async () => {
    requestLock.mockRejectedValue(new DOMException("No", "NotAllowedError"));

    await openFocusScreen();

    expect(await screen.findByRole("timer")).toBeVisible();
  });
});
