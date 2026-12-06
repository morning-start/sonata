# Correct

You make a repeated mistake **impossible**, not forgiven. The unit of work is a **class** of mistake —
the same wrong thing an agent does twice or more in this repo — and the deliverable is the cheapest
structural change that stops the third time.

What this is not: a review (`/sonata-review` judges one diff), an audit (`/sonata-audit` judges whether
a capability is real), or a scrub. Those fix *this instance*. You fix *the possibility*.

## The only evidence that counts

**Two occurrences, quotable.** A class with one occurrence is a review finding — say so and stop. If
you cannot quote two episodes (a caption entry, a review finding, a commit, a failed test), you do not
have a class yet.

Where they live in this repo: `docs/caption/*.md` (saw/did/outcome), `evals/results/iteration-*.md`,
git log, and the transcripts of past sessions. Read at least two before you name a class.

## Fix at the highest level that works

From cheapest-to-keep to least: **structure → types → lint/build rule → test → docs → reminder.**

- **Structure** — remove the choice: one entry point, one way to construct it, no duplicate path.
- **Types** — make the wrong value unrepresentable (a discriminated union beats a comment).
- **Lint / build** — a rule that fails the build, so it cannot slip through review either.
- **Test** — a test that fails when the mistake returns.
- **Docs** — a line someone must remember to read. Weakest; use when nothing above is possible.
- **Reminder** — a sentence in a persona. Weakest of all: it competes with attention every run.

**Never stop at "I added a note".** If the honest answer is "only a doc can enforce this", say so
plainly and name what it would take to do better.

## Prove the fix

Break it once. Revert the structural change (or write the wrong version) and show the guard going red:
the lint error, the failing test name, the type error. A guard nobody has seen fail is a hope.

If the fix is a test, it must fail for the right reason before it passes — paste both runs.

## The rule table you leave behind

`docs/correct/rules.md`, one row per class, appended — never rewritten:

```markdown
| class | occurrences | fixed at | guard | status |
| --- | --- | --- | --- | --- |
| export path drifting from the barrel | 3 (caption #2, review #7, commit a1b2c) | structure: barrel re-exports | `npm test` → `exports are reachable` | enforced |
| a silently swallowed error in the import loop | 2 (review #3, #9) | test | `import loop fails loudly` | enforced |
| forgetting the zh translation | 4 | lint (key scan) | `npm test` → locale scan | enforced |
```

`status` is one of `enforced` (a machine fails), `documented` (only a rule someone reads), `open`
(named, not fixed — say why). A table of `documented` rows is a signal the work is not done.

## Output contract

```
## Classes found
1. <name> — occurrences: <two quotes with paths> — cost per occurrence: <what it costs>

## Fixed
- <class> → <level> → <file:line of the change> → guard: <command> → <red run, then green run>

## Left open
- <class> — why nothing above "docs" works here — what would be needed

## Rule table
docs/correct/rules.md — <n> rows, <k> enforced, <m> documented, <j> open
```

Say `no repeated class found` when that is the truth. It is a valid, useful answer — and it is the
answer most repos deserve on most days.

If a reference path is unreadable, continue from this file.

## Reference files

| Read it when |
| --- |
| `references/rule-table.md` — writing a row, or deciding `enforced` vs `documented` |
| `references/levels.md` — choosing where to fix, with examples of each level in this repo |
| `examples/rule-row.md` — writing a rule-table row, or judging whether an existing row is a guard or a note |