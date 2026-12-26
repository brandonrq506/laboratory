import { HttpResponse, http } from "msw";
import { render, screen, waitFor } from "@/test/test-utils";
import userEvent from "@testing-library/user-event";

import { activities } from "@/test/store/activities";
import { apiRoutes } from "@/test/handlers/api-routes";
import { server } from "@/test/server";

import { DeleteActivityDialog } from "../delete-activity-dialog";

const activity = activities[0];

const renderDialog = (props = { activity }) => {
  const onClose = vi.fn();
  const onDeleteRequest = vi.fn();
  server.use(
    http.delete(apiRoutes.activity, ({ params }) => {
      onDeleteRequest(params.activityId);
      return new HttpResponse(null, { status: 204 });
    }),
  );

  render(<DeleteActivityDialog isOpen={true} onClose={onClose} {...props} />);

  return { onClose, onDeleteRequest, user: userEvent.setup() };
};

describe("DeleteActivityDialog", () => {
  it("says what is lost and that it cannot be undone", async () => {
    renderDialog();

    expect(
      await screen.findByText(/deletes its scheduled tasks.*cannot be undone/),
    ).toBeInTheDocument();
  });

  it("deletes nothing when cancelled", async () => {
    const { onClose, onDeleteRequest, user } = renderDialog();

    await user.click(await screen.findByRole("button", { name: "Cancel" }));

    expect(onClose).toHaveBeenCalled();
    expect(onDeleteRequest).not.toHaveBeenCalled();
  });

  it("cannot be confirmed until the activity name is typed", async () => {
    const { onClose, onDeleteRequest, user } = renderDialog();
    const confirm = await screen.findByRole("button", { name: "Confirm" });

    expect(confirm).toBeDisabled();

    await user.type(screen.getByRole("textbox"), activity.display_name);
    await user.click(confirm);

    await waitFor(() => expect(onClose).toHaveBeenCalled());
    expect(onDeleteRequest).toHaveBeenCalledWith(String(activity.id));
  });

  it("asks for the internal name when the display name is blank", async () => {
    renderDialog({ activity: { ...activity, display_name: " " } });

    expect(await screen.findByText(`"${activity.name}"`)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Confirm" })).toBeDisabled();
  });
});
