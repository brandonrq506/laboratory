# Add tasks dialog

How people add tasks to a day, and how the dialog behaves. The `+` on the Timer page adds to today. The `+` on the Scheduled page adds to the selected date.

## What it is for

Planning a day means adding several tasks in a row, often on a phone. It is one search box and one list. It stays open while tasks are added, and nothing else takes space from the list.

## The dialog

- It is a pop-up, not a page. It has its own address, so the Back button closes it and stays on the same page.
- **Phone:** a sheet that slides up from the bottom and fills most of the screen.
- **Computer:** a box in the center of the screen, like the app's other pop-ups.
- **Top bar:** the search box and `✕`, which closes the dialog. The empty search box names the day: `Add to today…` or `Add to Tue, Jan 15…`.
- The search text is 16px. iPhones zoom into smaller search boxes.
- Everything that can be tapped is at least 44px tall.

## The list

- Routines come first, then activities, each from A to Z. There are no headings between them.
- An activity has a dot in the color of its category, the same as everywhere else in the app.
- A routine has a white dot. In light mode the dot has an outline.
- Hidden routines and routines with no items are not offered.
- Only the list scrolls.

## Adding

- Tapping a row adds it. The dialog stays open with the same search and scroll position.
- Tapping a routine adds all of its tasks.
- The row's dot becomes a spinner while the task is saved, then a `✓` for a moment. Nothing else on the row moves.
- A row can't be tapped again until its task is saved. Other rows can, and their tasks are saved in the order tapped.
- The button beside `+` decides whether tasks go to the top or the bottom of the day. At the top, the last one added comes first.
- A task added by mistake is deleted from the page, like any other task.

## Searching

- The list shows names that contain the text. Routines still come first, and within each group, names that start with the text come first.
- `Create 'Pilates'` appears after the results, unless something already has that exact name.
- It opens the app's usual activity form on top of the list, with the name filled in. Saving adds the new activity as a task, returns to the list and shows the `✓` beside the search. Back returns to the same search and adds nothing.

## Phone

- Opening the dialog does not open the keyboard.
- The search box is at the top and stays in the same spot when the keyboard opens, so the keyboard never covers it. The list shrinks to the space above the keyboard.

## Computer

- The search box is focused when the dialog opens.
- While searching, the first result is highlighted and Enter adds it. The search text is then selected, so typing replaces it: `sho`, Enter, `din`, Enter adds two tasks.
- The up and down arrows move through the rows. This comes from Headless UI's `Combobox`.

## Closing

`✕`, tapping outside, Escape and Back all close the dialog and keep everything that was added. While searching, the first Escape or tap outside ends the search, and the second closes the dialog.

## When something goes wrong

- **A task can't be added:** the row's dot becomes a red `!` for a moment, and the row can be tapped again.
- **Offline:** the magnifying glass becomes the crossed-out Wi-Fi icon, and rows can't be tapped.
- **The list can't be loaded:** the app's error page appears, with `Try again`.

## Choices and reasons

- **No undo, and no count of what was added.** Mistakes are rare and easy to fix on the page. The space on the row is for the durations in #2007.
- **Alphabetical, not most used first.** With search, a predictable order is easier to scan.
- **Search at the top on phones.** The installed app has little control over the keyboard. At the top, the search box is always visible.
- **No headings or jump buttons.** They left too little of the list visible.
- **`✕`, not a `Done` button.** Tasks are saved as they are tapped, so there is nothing to confirm.
- **The app's own colors, buttons and pop-up style.** The experience came from removing clutter, not from a new look.
