# The rule table

One row per mistake class. Append, never rewrite: the table is the history of what this repo has
decided to make impossible, and a rewritten table loses exactly the part worth keeping — which
guards were tried and what they cost.

## Columns, and why each exists

| column | what it holds | why |
| --- | --- | --- |
| `class` | the mistake, named by its cause, not its symptom | "export path drifting from the barrel", not "build broke" |
| `occurrences` | count + the two quotes that prove it | a class with one occurrence is a review finding |
| `fixed at` | structure / types / lint / test / docs / reminder | the level is the decision worth reviewing |
| `guard` | the command, rule name or file that fails | "a note in the persona" is not a guard |
| `status` | `enforced` / `documented` / `open` | a table of `documented` rows means the work is not done |

## Status is the honest part

- **enforced** — something fails without a human remembering. A test, a lint rule, a type error, a
  build step. This is the only status that survives a busy week.
- **documented** — a rule a person must read. Legitimate when no machine can check it (a performance
  budget, an external API constraint), but it is a **debt**, and the table should show how many.
- **open** — named, not fixed. Keep it: an unnamed class returns; a named open one gets picked up.

## What goes in `guard`

The thing that actually fails, spelled so someone can run it:

- `npm test` → `exports are reachable`
- `eslint` → `no-restricted-imports`
- `tsc` → error at `src/x.ts:12`

Never "the persona says". A persona is a reminder; put that in `fixed at` as `reminder` and let
`status` say `documented`.

## Pruning

A row leaves the table only when the thing it protects no longer exists (the module was deleted, the
API retired). Then mark it `retired` with the commit — do not delete the row, or the next person
re-derives the same class.