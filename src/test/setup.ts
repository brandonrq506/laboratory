import "./setup-dom";
import { configure } from "@testing-library/react";
import { server } from "./server";

vi.mock("@/libs/tanstack-devtools", () => ({
  TanStackDevtoolsWrapper: () => null,
}));

/* GitHub's machines can take more than a second to open a page for the first time. */
configure({ asyncUtilTimeout: 3000 });

beforeAll(() => server.listen({ onUnhandledFrame: "error" }));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());
