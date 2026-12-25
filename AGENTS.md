# AGENTS.md

Laboratory is a personal productivity app. This repo is its frontend; the Rails API it calls is the sibling repo `../laboratory-api`. One person maintains it, so prefer less code and fewer new mechanisms.

## Before code

When a ticket needs new files, send the list first and wait for approval. For each file, give:

- the job it does, its rough size and the requirement that needs it
- the closest thing in this app or its libraries, and what would make it fit, or "not checked"

If one requirement causes most of the code, show the version without it.

## What the code doesn't show

- **Naming a type, util, constant or test:** use the terms in `GLOSSARY.md`, not the ones it lists under _Avoid_.
- **Typing an API request or response:** check the serializer, controller and model in `../laboratory-api/app`. Response types and MSW mocks here are handwritten, so they can be wrong.
- **Libraries own the hard parts:** TanStack Query owns server state, request order and save status. Headless UI owns keyboard and screen reader behavior.
- **`useEffect`** is for syncing with something outside React. Ask before adding one, or a custom store in its place.
- **Entity types:** `types/[entity].ts` holds everything about one entity, because those types change together. Form values go in `types/[entity]-form.ts`.

## Finish

`npm run check:changed` is the quick check while working. The change is done when:

1. `npm run linters` passes. It also fixes formatting in place.
2. `/code-review` has run, and so has a fresh agent told only: "Follow `docs/design-review.md`", the diff command and the ticket.

## Pull requests

- Title: `[ISSUE_NUMBER] What is different now`, such as `[1731] Now only display active routines`. Without an issue, use `[CODEX]`.
- Body: fill in `pull_request_template.md`.
