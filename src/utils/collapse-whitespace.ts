/** Matches how the browser displays text, which hides extra spaces. */
export const collapseWhitespace = (text: string) =>
  text.trim().replace(/\s+/g, " ");
