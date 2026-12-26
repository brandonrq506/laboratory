import { useState } from "react";

import { render, screen } from "@/test/test-utils";
import { ResponsiveDialog } from "../responsive-dialog";
import userEvent from "@testing-library/user-event";

const PageWithDialog = () => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button type="button" onClick={() => setIsOpen(true)}>
        Open
      </button>
      {isOpen && (
        <ResponsiveDialog
          hasHeader
          title="Add Activity"
          onClose={() => setIsOpen(false)}>
          <input aria-label="Name" />
        </ResponsiveDialog>
      )}
    </>
  );
};

describe("ResponsiveDialog", () => {
  it("hides the page behind it when it opens again", async () => {
    const user = userEvent.setup();
    render(<PageWithDialog />);

    await user.click(screen.getByRole("button", { name: "Open" }));
    await user.click(screen.getByRole("button", { name: "Close" }));
    await user.click(screen.getByRole("button", { name: "Open" }));

    expect(
      screen.getByRole("dialog", { name: "Add Activity" }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Open" }),
    ).not.toBeInTheDocument();
  });
});
