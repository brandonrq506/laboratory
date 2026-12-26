import { render, screen } from "@/test/test-utils";
import { ActivityForm } from "../activity-form";
import userEvent from "@testing-library/user-event";

const renderForm = (
  initialValues?: React.ComponentProps<typeof ActivityForm>["initialValues"],
) => {
  const onSubmit = vi.fn();
  render(
    <ActivityForm
      onSubmit={onSubmit}
      submitButtonText="Submit"
      initialValues={initialValues}
    />,
  );

  return { onSubmit, user: userEvent.setup() };
};

const reading = {
  display_name: "Reading",
  category_id: { value: 1, label: "Productive" },
  exp_time_hours: 0,
  exp_time_minutes: 30,
};

describe("ActivityForm", () => {
  it("focuses on the 'Name' input by default", () => {
    renderForm();

    expect(screen.getByLabelText("Name *")).toHaveFocus();
  });

  it("asks only for a name, a category and an expected time", () => {
    renderForm(reading);

    expect(screen.getAllByRole("textbox")).toEqual([
      screen.getByLabelText("Name *"),
    ]);
    expect(screen.getAllByRole("spinbutton")).toEqual([
      screen.getByLabelText("Exp. Hours"),
      screen.getByLabelText("Exp. Minutes"),
    ]);
    expect(screen.getByLabelText("Category *")).toBeInTheDocument();
  });

  it("shows default options when provided", () => {
    renderForm(reading);

    expect(screen.getByLabelText("Name *")).toHaveValue("Reading");
    expect(screen.getByLabelText("Category *")).toHaveTextContent("Productive");
    expect(screen.getByLabelText("Exp. Hours")).toHaveValue(0);
    expect(screen.getByLabelText("Exp. Minutes")).toHaveValue(30);
  });

  it("requires necessary values before submitting", async () => {
    const { onSubmit, user } = renderForm();

    await user.click(screen.getByRole("button", { name: "Submit" }));

    expect(onSubmit).not.toHaveBeenCalled();
    expect(screen.getByText("Name is required")).toBeInTheDocument();
    expect(screen.getByText("A category must be selected")).toBeInTheDocument();
    expect(
      screen.getByText("Activities should take at least 1 minute"),
    ).toBeInTheDocument();
  });

  it("does not accept a name made only of spaces", async () => {
    const { onSubmit, user } = renderForm({ ...reading, display_name: "" });

    await user.type(screen.getByLabelText("Name *"), "   ");
    await user.click(screen.getByRole("button", { name: "Submit" }));

    expect(onSubmit).not.toHaveBeenCalled();
    expect(screen.getByText("Name is required")).toBeInTheDocument();
  });

  it.each([
    ["Exp. Hours", "24", "Can't be longer than a day"],
    ["Exp. Hours", "-1", "Hours can't be negative"],
    ["Exp. Minutes", "60", "Minutes must be less than an hour"],
    ["Exp. Minutes", "-1", "Minutes can't be negative"],
  ])("does not accept %s of %s", async (label, value, message) => {
    const { onSubmit, user } = renderForm(reading);

    await user.clear(screen.getByLabelText(label));
    await user.type(screen.getByLabelText(label), value);
    await user.click(screen.getByRole("button", { name: "Submit" }));

    expect(onSubmit).not.toHaveBeenCalled();
    expect(screen.getByText(message)).toBeInTheDocument();
  });

  it("focuses on the minutes input when hours and minutes are both 0", async () => {
    const { onSubmit, user } = renderForm({ ...reading, exp_time_minutes: 0 });

    await user.click(screen.getByRole("button", { name: "Submit" }));

    expect(onSubmit).not.toHaveBeenCalled();
    expect(screen.getByLabelText("Exp. Minutes")).toHaveFocus();
    expect(
      screen.getByText("Activities should take at least 1 minute"),
    ).toBeInTheDocument();
  });
});
