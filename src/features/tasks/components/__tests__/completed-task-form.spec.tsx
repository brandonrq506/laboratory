import { render, screen } from "@/test/test-utils";
import userEvent from "@testing-library/user-event";

import { CompletedTaskForm } from "../completed-task-form";
import type { CompletedTaskFormType } from "../../types/task-form";

import { completedTasks } from "@/test/store/tasks";

describe("CompletedTaskForm", () => {
  const task = completedTasks[0];
  const initialValues: CompletedTaskFormType = {
    activity: { label: task.activity.name, value: task.activity.id },
    end_time: task.end_time,
    expected_seconds: task.expected_seconds,
    note: task.note,
    start_time: task.start_time,
  };

  it('renders both "Start Time" and "End Time" inputs when', () => {
    render(
      <CompletedTaskForm
        task={task}
        onSubmit={vi.fn()}
        initialValues={initialValues}
      />,
    );

    expect(screen.getByLabelText("Start Time")).toBeInTheDocument();
    expect(screen.getByLabelText("End Time")).toBeInTheDocument();
  });

  it("displays the correct button text", () => {
    render(
      <CompletedTaskForm
        task={task}
        onSubmit={vi.fn()}
        initialValues={initialValues}
      />,
    );
    expect(
      screen.getByRole("button", { name: "Update Task" }),
    ).toBeInTheDocument();
  });

  it("shows error message when end time is before start time", async () => {
    const user = userEvent.setup();
    const now = new Date().toISOString().substring(0, 16);
    const pastTime = new Date(Date.now() - 60 * 60 * 1000).toISOString();

    render(
      <CompletedTaskForm
        task={task}
        onSubmit={vi.fn()}
        initialValues={{
          ...initialValues,
          start_time: now,
          end_time: pastTime,
        }}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Update Task" }));

    expect(
      await screen.findByText("End time must be after start time"),
    ).toBeInTheDocument();
  });

  it("sets the notes textarea to have 4 rows", () => {
    render(
      <CompletedTaskForm
        task={task}
        onSubmit={vi.fn()}
        initialValues={initialValues}
      />,
    );

    const notesTextArea = screen.getByLabelText("Notes");
    expect(notesTextArea).toHaveAttribute("rows", "4");
  });

  it("asks for an activity when it was cleared and does not submit", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();

    render(
      <CompletedTaskForm
        task={task}
        onSubmit={onSubmit}
        initialValues={initialValues}
      />,
    );

    await user.click(screen.getByRole("combobox"));
    await user.clear(screen.getByRole("combobox"));
    await user.keyboard("{Escape}");
    await user.click(screen.getByRole("button", { name: "Update Task" }));

    expect(
      await screen.findByText("Please select an activity"),
    ).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });
});
