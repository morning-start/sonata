# Rule table

One row per mistake class that this repo has decided to make impossible. Append; never rewrite.
Format and the reason for each column: `agents/correct/references/rule-table.md`.

| class | occurrences | fixed at | guard | status |
| --- | --- | --- | --- | --- |
| command prefix drifting after the rename | 4 (`/pua`, `src/pua.js`, `agents/pua`, `repository.url`) | lint: the rename script + `node evals/run.mjs` | `npm test` → `registered commands` | enforced |
| a persona claiming a surface it does not have | 1 (surface table vs personas) | structure: `describeSurface` generated from `SURFACE` | `npm test` → `each persona is injected with its declared surface` | enforced |
| a spec delta merging without the old wording | 2 (review of 0.34.0) | test: `checkChange` requires `<!-- was: -->` | `npm test` → `spec: the shape check catches what a model would miss` | enforced |
| a parenthesised JS string breaking on a line wrap | 2 (index.js, src/spec.js) | docs: this table, plus `node --check` before commit | manual | documented |