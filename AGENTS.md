# AGENTS.md

Laboratory is a personal productivity app. This repo is its frontend; the Rails API it calls is the sibling repo `../laboratory-api`.

## Read first

- **Proposing, planning or judging a feature**: `PRODUCT.md`. Update it in the same change that adds, removes or alters what the user can do.
- **Naming** a type, util, constant or test: `GLOSSARY.md`, then the Naming section below.
- **Typing an API request or response**: the matching serializer, controller and model in `../laboratory-api/app`. Response types and MSW mocks here are handwritten, so they can be wrong.
- **Changing how a query or mutation fetches, caches or updates**: the current TanStack Query docs page for it. Search with `npx -y @tanstack/cli search-docs "<topic>" --library query --framework react`, pick a React guide or reference page, then read it with `npx -y @tanstack/cli doc query <path>`, where `<path>` is the URL after `/docs/`, minus any `#` anchor.

## Before code

When a ticket needs new files other than specs, plan first. Write two files in your scratchpad:

- `names.md`: one line for each new name that other files will use, as its caller writes it, such as `<TaskTimeLeft task={task} onTimeUp={beepTwice} />`. Nothing else goes in it.
- `plan.md`: the ticket, then the job of each new file, its rough size, the requirement that needs it, and the strongest existing way to do that job in this app or its libraries, after opening its source. For new state, add what it stores, who owns it and what resets it.

Give both paths to a fresh agent told only: "Follow `docs/design-review.md`". Apply its verdicts, then start coding. The pull request says which verdicts you rejected and why, and which requirement cost the most code.

## Where code goes

- `.tsx` files hold components and their prop types. Other types and helper functions go in `.ts` files.
- Code used by one feature goes in `src/features/[feature]`, with types in `types/` and helpers in `utils/`. Shared code goes in `src/types` and `src/utils`.
- Group types that change together. `types/[entity].ts` holds everything about one entity: its constants, what the API returns and what it accepts. Form values go in `types/[entity]-form.ts`. Any other type that only one file uses lives in that file.
- Before adding a file, open its closest existing equivalent and mirror its structure.

## Code style

- Use `useEffect` only to sync with something outside React, after ruling out the alternatives in React's "You Might Not Need an Effect". Use `any` only after ruling out the alternatives. Add either without asking, and say in the pull request why it was needed.
- Add `useMemo`, `useCallback` or `memo` only for a slowdown you measured, after trying to move state down or pass content as `children`. `useMemo` and `useCallback` are also fine when something needs the same object or function on every render.
- Use `interface` by default, and `type` for unions and computed types.
- Let TypeScript infer types where it can, and build on a library's own types when wrapping it.
- Use `date-fns` for date and time logic.
- Show a change before the server answers with `optimisticMutation` from `src/utils/tanstack/helpers/optimistic-mutation`, as in `use-delete-task.ts`: you describe the change, and it undoes failures and refreshes once at the end. When the screen waits for the server, refresh with `invalidateQueries` from `invalidate-queries` in the same folder.
- Put a blank line between the distinct blocks of a function: guards, setup, each rule, the result.

## Naming

Someone reading only the line that uses a name should know what it does.

- Take words from `GLOSSARY.md` or the screen, over the ones the glossary lists under _Avoid_: `task`, not `timeBox`.
- Name a function for what it returns or changes: `getBigNumberAndLabel`, not `describeMinutesLeft`.
- When no honest name fits, change the code. A timer that secretly beeped now receives the beep: `<TaskTimeLeft task={task} onTimeUp={beepTwice} />`.
- When Brandon rejects a name, offer to put it and its replacement here, in place of the weakest example.

## Tests

- Test application behavior: what the user can do, what the app saves, and what the screen shows as a result. A change that only moves elements around leaves every test passing.
- Assert that something is absent when the app's state decides it, such as no `Stop` while nothing is running. When a ticket removes something for good, deleting its tests is enough.
- Specs go in a `__tests__` folder beside the code they test.
- Import `render` and `screen` from `@/test/test-utils` when the spec needs the app's providers, and from `@testing-library/react` when it doesn't.
- Mock the API with MSW: default handlers in `src/test/handlers`, URLs from its `api-routes.ts`, and `server.use` for one spec's special case.
- `src/test/setup-dom.ts` unmounts the app and restores the clock, spies and stubbed globals after every test, so specs don't. Only the `node` project in `vite.config.ts`, which runs the specs of plain functions in `utils` folders, goes without it.
- A passing run prints no warnings. Vitest hides them from agents, so check a new spec with `npx vitest run --silent=false <file>`. A `not wrapped in act` warning usually means the page kept changing with no `findBy` or `waitFor` waiting for it. Go back a page with `goBack` from `renderAppAt`.
- Reuse the data in `src/test/store` and the helpers in `src/test/utils` before writing new ones.

## Verification

1. After each step, run `npm run check:changed`. It checks types, then lints uncommitted files and runs the tests they affect.
2. Before opening a pull request, show Brandon each new or changed name that other files use, with what it does in a few words, and rename the ones he rejects.
3. Finish with one passing run of `npm run linters`. It covers the whole project and also fixes formatting and lint in place.

## Pull requests

- Title: `[ISSUE_NUMBER] What is different now`, such as `[1731] Now only display active routines`. Without an issue, use `[ad-hoc]`.
- Body: fill in `pull_request_template.md`.
