/** A ref that brings an element into view when it appears, such as an error below the visible part of a form. */
export const scrollIntoView = (element: HTMLElement | null) => {
  element?.scrollIntoView({ block: "nearest" });
};
