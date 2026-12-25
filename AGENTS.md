# AGENTS.md

Laboratory is a personal productivity app. This repo is its frontend; the Rails API it calls is the sibling repo `../laboratory-api`. One person maintains it, so prefer less code and fewer new mechanisms.

## Before code

When a ticket needs new files, write the plan first. For each file, give:

- the job it does, its rough size and the requirement that needs it
- the strongest existing way to do that job, in this app or its libraries, after opening its source

Give the plan and the ticket to a fresh agent told only: "Follow `docs/design-review.md`". Apply its verdicts, then start coding. The pull request says which verdicts you rejected and why, and which requirement cost the most code.

## What the code doesn't show

- **Naming a type, util, constant or test:** use the terms in `GLOSSARY.md`, not the ones it lists under _Avoid_.
- **Typing an API request or response:** check the serializer, controller and model in `../laboratory-api/app`. Response types and MSW mocks here are handwritten, so they can be wrong.
- **Changing how a query or mutation fetches, caches or updates**: the current TanStack Query docs page for it. Search with `npx -y @tanstack/cli search-docs "<topic>" --library query --framework react`, pick a React guide or reference page, then read it with `npx -y @tanstack/cli doc query <path>`, where `<path>` is the URL after `/docs/`, minus any `#` anchor.
- **Libraries own the hard parts:** TanStack Query owns server state, request order and save status. Headless UI owns keyboard and screen reader behavior.
- **`useEffect`** is for syncing with something outside React. Before adding one, rule out the alternatives in React's "You Might Not Need an Effect". The pull request says why it is needed.
- **Entity types:** `types/[entity].ts` holds everything about one entity, because those types change together. Form values go in `types/[entity]-form.ts`.

## Finish

`npm run check:changed` is the quick check while working. The change is done when:

1. `npm run linters` passes. It also fixes formatting in place.
2. `/code-review` has run, and a fresh agent has reviewed the diff the same way as the plan.

## Pull requests

- Title: `[ISSUE_NUMBER] What is different now`, such as `[1731] Now only display active routines`. Without an issue, use `[CODEX]`.
- Body: fill in `pull_request_template.md`.
