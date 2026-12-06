# Where to fix: six levels, weakest last

The level you choose is the decision this role exists to make well. Cheapest to keep is first.

## 1. Structure — remove the choice

The mistake becomes impossible because there is no longer a way to make it.

- Two modules that must stay in sync → generate one from the other, or keep only one.
- A required field people forget → make it a constructor argument, not a convention.
- The export path drifting from the barrel → the barrel re-exports, callers cannot reach the file.

Signal you are here: the diff **deletes** a way of doing things. Most of the time this is the answer.

## 2. Types — make the wrong value unrepresentable

- `string` that must be one of three → a union, or a branded type.
- "amount in cents, never a float" → a type that only constructs from integers.
- A nullable result that callers forget to check → return the discriminated union.

Signal: the compiler fails the wrong use, and the author does not have to remember anything.

## 3. Lint or build rule — machine-enforced, repo-wide

- A forbidden import (`no-restricted-imports`).
- A required header or codegen freshness check.
- A locale-key scan: every key used exists in both languages.

This repo already does the last one — `evals/run.mjs` scans i18n keys. That is the shape to copy:
**a rule that fails `npm test`**, because a red suite is the one signal everyone already respects.

## 4. Test — a guard with a name

- The failing case that reproduces the mistake, kept forever.
- Written so the failure message says what went wrong, not just "expected true to be false".

Weaker than a lint rule (it only covers the paths someone thought to write), stronger than a comment.

## 5. Docs — a rule someone must read

Legitimate for things no machine can check: a performance budget, an external API's rate limit, a
deployment order. Keep it short, put it where the work happens, and **mark the row `documented`** so
the table shows the debt.

## 6. Reminder — a sentence in a persona

The weakest: it competes with attention on every run, and it degrades silently. Use it only when the
five above are genuinely impossible, and say in the entry why.

## Choosing, in one line

Ask: **what would have to be true for this mistake to be impossible?** If the answer is "one fewer
way to do it", you are at level 1 — go there even though it is the bigger diff. If the answer is
"someone would have to remember", you are at level 5 — write it down as debt and say so.