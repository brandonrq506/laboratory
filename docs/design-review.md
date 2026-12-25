# Design review

Review a change before the owner reads it. You are given its ticket, and either the plan or the diff. Read only, with no servers running.

**Goal:** find code the owner would not want to own. One person maintains this app, so each new mechanism is something they must understand and maintain forever. A second way to do what the app already does counts as a new mechanism, even when it is shorter. They want React components composed from small pieces, server state left to the data library, and accessibility left to the component library.

**Done when** every new file has a verdict: keep, replace or delete. For each one, name the job it does and the strongest existing way to do that job, in this app or in its installed libraries. Open the library's own types or source in `node_modules` before you say it can or can't do something. A piece that nearly fits counts: say what small change would make it fit.

Also question the ticket. If one requirement is responsible for a large share of the code, name it, estimate the share, and say what the simplest version without it would look like. The owner can change requirements.

Report in under 500 words: the few changes that would remove the most code first, each with its file, the replacement, and how sure you are. Then the verdict list, one short line per file.
