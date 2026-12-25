/** Safari focuses an input when its selection is set, and Headless UI sets it on opening, which would bring up the keyboard. */
export const ignoreSelectionChanges = (input: HTMLInputElement | null) => {
  if (input) input.setSelectionRange = () => {};
};
