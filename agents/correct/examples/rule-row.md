# One row, written well

## Good

```markdown
| class | occurrences | fixed at | guard | status |
| --- | --- | --- | --- | --- |
| export path drifting from the barrel | 3 (caption #2, review #7, commit a1b2c) | structure: the barrel re-exports, callers cannot reach the file | `npm test` → `exports are reachable` | enforced |
```

Why it works: the class is named by its **cause** (`drift`), not its symptom (`build broke`); the
occurrences are quotable; the fix **removes a way of doing it**; the guard is a command someone can
run; and `status` is honest.

## Weak

```markdown
| class | occurrences | fixed at | guard | status |
| --- | --- | --- | --- | --- |
| build breaks sometimes | "several times" | docs | "be careful with exports" | documented |
```

Why it fails: `build breaks` is a symptom anyone could guess; "several times" cannot be checked; the
fix is a sentence somebody must remember; `documented` is the honest status **and that is the problem**
— this row is a debt, not a result.

## The test for a row

Read it back and ask: **could a new teammate, without me, tell whether this class has come back?**
If the answer is no, the row is a note, not a guard.