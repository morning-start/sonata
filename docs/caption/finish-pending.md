# Caption: 收掉 correct 的欠账与两个子词

- Task: 把 /sonata-correct 的三处欠账补齐（i18n 真键、一个 examples、rules 样例），并把 review/audit 的两个子词落到人格
- Criteria: 三条 i18n 键在 zh/en 都存在；correct 有一份 examples 且被 AGENT.md 提到；docs/correct/rules.md 存在且有 enforced 行；review 与 audit 的 references 里各有一段子词语义；`node evals/run.mjs` 全绿
- Gate: `node evals/run.mjs`
- Flow: 改文档与人格（不动命令逻辑）
- Approved: 人上一轮批了「correct + 两个子词」

## Plan

- [x] correct 的三条 i18n 键进 zh 与 en 1
- [x] `agents/correct/examples/rule-row.md` + AGENT.md 里引用它 2
- [x] `docs/correct/rules.md` 样例（至少一行 enforced） 3
- [x] review 的 `adversarial` 子词写进 references/evidence.md 4
- [x] audit 的 `perf` 子词写进 references/audit-passes.md 5

## 1. 三条键与两个子词

- Saw: `descriptionKey` 借用了 `cmd.spec`，菜单里 correct 会显示成规范命令的描述。
- Decided: 补真键；子词不新增命令，写进各自 references（一个角色的另一种强度，是参数不是新活）。
- Did: 见上面的文件清单。
- Evidence: `node evals/run.mjs` 全绿；`Select-String 'cmd.correct' src/i18n.js` 命中 zh 与 en 各一行。
- Outcome: done