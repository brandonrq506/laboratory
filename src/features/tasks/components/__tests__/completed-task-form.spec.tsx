import { render, screen } from "@/test/test-utils";
import userEvent from "@testing-library/user-event";

import { CompletedTaskForm } from "../completed-task-form";

import { completedTasks } from "@/test/store/tasks";

describe("CompletedTaskForm", () => {
  it('renders both "Start Time" and "End Time" inputs when', () => {
    const task = completedTasks[0];

    render(
      <CompletedTaskForm
        task={task}
        onSubmit={vi.fn()}
        initialValues={{
          start_time: task.start_time,
          end_time: task.end_time,
          activity: {
            label: task.activity.display_name,
            value: task.activity.id,
          },
          note: task.note,
        }}
      />,
    );

    expect(screen.getByLabelText("Start Time")).toBeInTheDocument();
    expect(screen.getByLabelText("End Time")).toBeInTheDocument();
  });

  it("displays the correct button text", () => {
    const task = completedTasks[0];

    render(
      <CompletedTaskForm
        task={task}
        onSubmit={vi.fn()}
        initialValues={{
          end_time: task.end_time,
          start_time: task.start_time,
          activity: {
            label: task.activity.display_name,
            value: task.activity.id,
          },
          note: task.note,
        }}
      />,
    );
    expect(
      screen.getByRole("button", { name: "Update Task" }),
    ).toBeInTheDocument();
  });

  it("shows error message when end time is before start time", async () => {
    const user = userEvent.setup();
    const task = completedTasks[0];

    const now = new Date().toISOString().substring(0, 16);
    const pastTime = new Date(Date.now() - 60 * 60 * 1000).toISOString();

    render(
      <CompletedTaskForm
        task={task}
        onSubmit={vi.fn()}
        initialValues={{
          start_time: now,
          end_time: pastTime,
          activity: {
            label: task.activity.display_name,
            value: task.activity.id,
          },
          note: task.note,
        }}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Update Task" }));

    expect(
      await screen.findByText("End time must be after start time"),
    ).toBeInTheDocument();
  });

  it("sets the notes textarea to have 4 rows", () => {
    const task = completedTasks[0];

    render(
      <CompletedTaskForm
        task={task}
        onSubmit={vi.fn()}
        initialValues={{
          start_time: task.start_time,
          end_time: task.end_time,
          activity: {
            label: task.activity.display_name,
            value: task.activity.id,
          },
          note: task.note,
        }}
      />,
    );

    const notesTextArea = screen.getByLabelText("Notes");
    expect(notesTextArea).toHaveAttribute("rows", "4");
  });

  it("asks for an activity when it was cleared and does not submit", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    const task = completedTasks[0];

    render(
      <CompletedTaskForm
        task={task}
        onSubmit={onSubmit}
        initialValues={{
          start_time: task.start_time,
          end_time: task.end_time,
          activity: {
            label: task.activity.display_name,
            value: task.activity.id,
          },
          note: task.note,
        }}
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
