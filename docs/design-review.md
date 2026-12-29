# Design review

Review a plan before any code is written. You get the paths of `names.md` and `plan.md`. Judge by reading: write no code and run no tests or servers.

**Goal:** find code the owner would not want to own. One person maintains this app, so each new mechanism is something they must understand and maintain forever. A second way to do what the app already does counts as a new mechanism, even when it is shorter. They want React components composed from small pieces, server state left to TanStack Query, and accessibility left to Headless UI.

## 1. Guess the names

Open `names.md` alone. For each line, write what you believe the name does, including any side effect. Finish every guess before you open `plan.md`: once you know the answer, every name looks clear.

Then open `plan.md` and compare. A name fails when your guess was wrong or missed something its caller must know. Suggest a clearer name, or a change to the code when no honest name fits.

## 2. Judge the files

Give every new file a verdict: keep, replace or delete. Name the job it does and the strongest existing way to do that job, in this app or its installed libraries. Open that source, in `src` or `node_modules`, before you say what it can or can't do. A piece that nearly fits counts: say what small change would make it fit.

## 3. Check the state

When the plan adds or moves state, answer each line of `Done when` in `.claude/skills/react-state-handling/SKILL.md` with pass or fail, and what fails it. Judge the lines about tests and the pull request by what the plan promises.

## 4. Question the ticket

When one requirement causes a large share of the code, name it, estimate the share, and describe the simplest version without it. The owner can change requirements.

## Report

1. The changes that would remove the most code, largest first, each with its file, its replacement and how sure you are.
2. Every name, with your guess from step 1 word for word, and pass or fail.
3. Every new file, with its verdict in one line.
4. The state answers, when step 3 applied.
