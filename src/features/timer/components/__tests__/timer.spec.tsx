import { render, screen } from "@/test/test-utils";
import { Timer } from "../timer";

vi.useFakeTimers();

describe("Timer", () => {
  it("turns amber past the expected end", () => {
    // started 10s ago
    const startPast = new Date(Date.now() - 10_000).toISOString();
    // expired 5s ago
    render(<Timer start_time={startPast} exp_seconds={5} />);

    // Display minus sign
    const el = screen.getByText(/-/);
    expect(el).toHaveClass("text-warning-text");
  });
});
