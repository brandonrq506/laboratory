# Issue tracker

Tickets for the frontend and the API are GitHub issues in `brandonrq506/laboratory`, on the `Laboratory` board (project 1 of `brandonrq506`). Use the `gh` CLI.

## Creating a ticket

- **Assignee**: `brandonrq506`.
- **Status on the board**: `Backlog`, unless Brandon names another.
- **Labels**: `bug` for a bug. Skip the triage labels that skills ask for, such as `ready-for-agent`.
- **Order**: when a ticket needs another one first, link them with GitHub's own "blocked by": `gh api --method POST repos/brandonrq506/laboratory/issues/<number>/dependencies/blocked_by -F issue_id=<id>`. `<id>` comes from `gh api repos/brandonrq506/laboratory/issues/<blocking_number> --jq .id`.

## Writing a ticket

Use the `/ticket-to-readable` skill, which adds the acceptance criteria with `/write-ac`. After them, add `Implementation notes` and `Out of scope`.

Title: `[<Area>]` then what is different for the user, such as `[Routines] Remember the minutes of each activity`.
