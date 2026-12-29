---
name: jest-dom-assertions
description: >-
  Pick the jest-dom matcher for what a component test expects of an element. Use
  when writing or reviewing a *.spec.tsx that asserts on something it queried from
  the screen: present, visible, disabled, checked, focused, its value, text, name,
  attribute or class.
---

# jest-dom assertions

Assert on the element with a matcher that names what the user would notice. No lint
rule checks this, so review for it. The matchers are already registered.

| Checking that an element… | Use                                           | In place of                                          |
| ------------------------- | --------------------------------------------- | ---------------------------------------------------- |
| is there                  | `expect(getBy…).toBeInTheDocument()`          | `.toBeDefined()`, `.toBeTruthy()`, `.not.toBeNull()` |
| is not there              | `expect(queryBy…).not.toBeInTheDocument()`    | `.toBeNull()`, `.toHaveLength(0)`                    |
| can be seen               | `toBeVisible()`                               | `.style.display`, a `hidden` attribute or class      |
| is disabled, or enabled   | `toBeDisabled()`, `toBeEnabled()`             | `toHaveAttribute("disabled")`                        |
| is checked                | `toBeChecked()`                               | `.checked`, `toHaveProperty("checked", true)`        |
| is required               | `toBeRequired()`                              | `toHaveAttribute("required")`                        |
| has a value               | `toHaveValue("hello")`                        | `.value`, `toHaveAttribute("value", …)`              |
| has focus                 | `toHaveFocus()`                               | `document.activeElement`                             |
| has a text                | `toHaveTextContent(/^Total$/)`                | `.textContent`                                       |
| is announced by a name    | `toHaveAccessibleName("Delete task")`         | `toHaveAttribute("aria-label", …)`                   |
| has any other attribute   | `toHaveAttribute("href", "/home")`            | `getAttribute()`, `hasAttribute()`                   |
| has a class, or a style   | `toHaveClass("active")`, `toHaveStyle({ … })` | `.className`, `.classList`, `.style`                 |
| is empty                  | `toBeEmptyDOMElement()`                       | `.innerHTML`, `.firstChild`                          |

## Where a passing test can mislead

- **Absence needs `queryBy`.** `getBy` throws before the assertion runs.
- **In the document is not visible.** An element hidden with `display: none` passes `toBeInTheDocument()`. When the user must see it, use `toBeVisible()`.
- **A string matches part of the text.** `toHaveTextContent("Total")` passes on "Total minutes". For the whole text, use a regex with `^` and `$`.
- **A number input has a number.** Expect `toHaveValue(5)`, not `"5"`.
- **Disabled can come from a parent.** A button inside a disabled `fieldset` passes `toBeDisabled()` without having the attribute.

To count several elements, `expect(getAllBy…).toHaveLength(3)` is right.
