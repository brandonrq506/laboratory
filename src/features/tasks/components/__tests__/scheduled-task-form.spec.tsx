import { render, screen } from "@/test/test-utils";

import { ScheduledTaskForm } from "../scheduled-task-form";

import { scheduledTasks } from "@/test/store/tasks";
import { utcToLocalDate } from "@/utils/date-conversion";

describe("ScheduledTaskForm", () => {
  it("does not focus notes when an existing note is present", () => {
    const taskWithNote = scheduledTasks.find(
      (t) => t.note && t.note.length > 0,
    )!;

    render(
      <ScheduledTaskForm
        task={taskWithNote}
        onSubmit={vi.fn()}
        initialValues={{
          expected_seconds: taskWithNote.expected_seconds,
          note: taskWithNote.note,
          scheduled_at: utcToLocalDate(taskWithNote.scheduled_at),
        }}
      />,
    );

    const notes = screen.getByLabelText("Notes");
    expect(notes).toBeInTheDocument();
    expect(notes).not.toHaveFocus();
  });

  it("auto-focuses notes when no note is present", async () => {
    const taskWithoutNote = scheduledTasks.find((t) => !t.note)!;

    render(
      <ScheduledTaskForm
        task={taskWithoutNote}
        onSubmit={vi.fn()}
        initialValues={{
          expected_seconds: taskWithoutNote.expected_seconds,
          note: taskWithoutNote.note,
          scheduled_at: utcToLocalDate(taskWithoutNote.scheduled_at),
        }}
      />,
    );

    const notes = await screen.findByLabelText("Notes");
    expect(notes).toBeInTheDocument();
    expect(notes).toHaveFocus();
  });

  it("sets the notes textarea to have 4 rows", () => {
    const task = scheduledTasks[0];

    render(
      <ScheduledTaskForm
        task={task}
        onSubmit={vi.fn()}
        initialValues={{
          expected_seconds: task.expected_seconds,
          note: task.note,
          scheduled_at: utcToLocalDate(task.scheduled_at),
        }}
      />,
    );

    const notesTextArea = screen.getByLabelText("Notes");
    expect(notesTextArea).toHaveAttribute("rows", "4");
  });
});
