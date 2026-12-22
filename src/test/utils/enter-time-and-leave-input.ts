import { fireEvent, screen } from "@/test/test-utils";

export const enterTimeAndLeaveInput = (label: string, value: string) => {
  const input = screen.getByLabelText(label);
  fireEvent.change(input, { target: { value } });
  fireEvent.blur(input);
};
