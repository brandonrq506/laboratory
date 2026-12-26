import { render, screen, waitFor } from "@/test/test-utils";
import userEvent from "@testing-library/user-event";

import { DeleteRoutineDialog } from "../delete-routine-dialog";
import { routines } from "@/test/store/routines";

const [routine] = routines;

describe("DeleteRoutineDialog", () => {
  it("calls onClose when cancel button is clicked", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();

    render(
      <DeleteRoutineDialog isOpen={true} onClose={onClose} routine={routine} />,
    );

    await screen.findByRole("dialog", { name: "Delete Routine" });

    const cancelBtn = screen.getByRole("button", { name: "Cancel" });
    await user.click(cancelBtn);

    expect(onClose).toHaveBeenCalled();
  });

  it("calls onClose once the routine is deleted", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();

    render(
      <DeleteRoutineDialog isOpen={true} onClose={onClose} routine={routine} />,
    );

    await screen.findByRole("dialog", { name: "Delete Routine" });

    const deleteBtn = screen.getByRole("button", { name: "Confirm" });
    await user.click(deleteBtn);

    await waitFor(() => expect(onClose).toHaveBeenCalled());
  });
});
