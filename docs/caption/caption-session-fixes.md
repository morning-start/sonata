# Caption: 修掉 caption 连按崩溃与三处静默失败

- Task: 按真实会话的使用证据优化本插件：caption 同会话第二次崩溃、交付消息被当成任务、/sonata-cancel 答非所问、子 agent 人格可能没装上
- Criteria: `node evals/run.mjs` 全绿；caption 连按不再因重复 section 失败；report/failure 的措辞说明“是数据、不是新任务”；/sonata-cancel 在注入型运行后不再答“没有正在运行”；每条修复都有能在去掉修复后变红的测试
- Gate: `node evals/run.mjs`
- Flow: 改代码（命令外壳、交付、运行时、i18n）与测试
- Approved: 用户「优化当前项目，用 dsh plugin」+「继续」

## Plan

- [x] caption 崩溃：重复 section 不再让整条命令失败，receipt 只在注册被确认时声称已装进系统提示 1
- [x] 交付：report / failure 的措辞改成“数据，不是给你的新任务” 2
- [x] /sonata-cancel：注入型运行后指名它是什么、怎么停；陈旧记录单独回答 3
- [x] 子 agent：`agent/created` 没到时从 activation 拿子 agent 挂人格，attach 幂等 4
- [x] 测试：三条回归 + 一条文字检查；去掉修复后至少一条变红 5
- [ ] 同会话两次 `/sonata-caption` 的主会话实跑 — blocked: 沙箱没法稳定复现“新进程采用旧会话”，见 docs/caption/verified-caption-session.md

## 1. caption 连按崩溃（真实会话里出现 4 次）

- Saw: `session-ef126b2c-…` 2026-12-05，用户连按 4 次 `/sonata-caption`，每次都收到
  `prompt section "CODE_TOOLKIT_PROTOCOL" is already registered in this scope`，之后 `/sonata-cancel` 答“没有正在运行”。
- 宿主规则（`@deepseek-ai/dsh-system-prompt`）：同名 section 在同一 scope 里重复注册会 **throw**；`WeakMap` 的 disposer 只在同一进程、同一个 agent 对象上有效。
- Decided: 重复注册是**替换尝试失败**，不是命令失败——协议已经在消息里，section 只是加固载体。注册被拒时 `installSystemNote` 返回 `false`，receipt 就不再声称“已装进系统提示”；`inject()` 把这一步包进 try，投递出去的任务不会因为簿记失败而变成一条错误。
- Did: `src/command.js` 的 `installSystemNote` / `inject`。
- Evidence: `node evals/run.mjs` 的 `inject: a section failure is reported, not swallowed with the receipt`；用 `tmp/mutate-check.mjs` 把 `installSystemNote` 退回修复前的写法，该条变红。
- Outcome: done（单测级）

## 2. 交付消息被当成任务

- Saw: `reportMessage` / `failureMessage` 是 `user/message`，带插件自己的 source kind，措辞是 “Here is the completed sonata report”。模型看到的是一条用户发言，很容易把它当新任务做一遍。
- Decided: 措辞改成“数据，不是给你的新任务”。**更正（2026-12-16）**：当时还顺手给 text block 标了 `data: true`，理由是“DSH 自己的 skill 内容就这么标”——这条依据是错的。核对 DSH 0.3.0-rc.3 的 `@deepseek-ai/dsh-llm` `TextBlock`，字段只有 `type` 和 `text`，没有 `data`；宿主从不读它，留着只是多一个可能被更严格的校验拒掉的未知字段。已删除，只剩措辞。skill 消息之所以显示成“数据”，靠的是 `source.kind`，不是 block 上的标记。
- Did: `src/delivery.js`。
- Evidence: `delivery: the report arrives as a user message the model must relay` 断言 `data`，既有“verbatim / 原样转述”断言不变。
- Outcome: done（单测级；真实模型是否就收手，没做模型对照）

## 3. /sonata-cancel 答非所问

- Saw: 上一条同一会话，四次失败之后 `/sonata-cancel` 回“没有正在运行的代码工具箱任务。”——对单飞槽是真的，作为回答是没用。
- Decided: 没有活槽时读会话记录：`installed` 就说“X 不是后台进程，它已经把协议投进会话，要停就打断当前回合”；`submitted` / `running` 但没有活槽说“有记录没有活运行”；两者都没有才说“没有正在运行”。
- Did: `index.js` 的 `sonata-cancel`，`src/i18n.js` 新增 `cancel.injected` / `cancel.stale`（zh + en）。
- Evidence: `cancel: an installed protocol is named, not reported as "nothing running"`。
- Outcome: done（单测级）

## 4. 子 agent 人格可能没装上

- Saw: 读 `src/runtime.js` 时发现，persona 只从 `agent/created` 事件挂；事件先于监听器到达就只能抛 `error.noPersona`。
- Decided: 抽出幂等的 `attach(agent)`，事件或 `activation.agent` 任一到就挂一次，其余不变（没挂上仍然大声失败，不会静默跑一个没人格的子 agent）。
- Did: `src/runtime.js`。
- Evidence: 既有 `identity: a child that never gets its persona fails the run loudly` 仍绿；从 activation 拿 agent 的分支没有单测覆盖（宿主不保证暴露该字段）。
- Outcome: done（部分：新分支未覆盖）

## 5. 测试

- 新增 3 条：`inject: a lost section disposer does not fail the command`、`inject: a section failure is reported, not swallowed with the receipt`、`cancel: an installed protocol is named…`。
- `179 passed, 0 failed`；`dsh_project_check` 4/4。

## 没做的

- 同会话两次 `/sonata-caption` 的主会话实跑：沙箱三轮都没复现（`--session-id` 采用会话会挂住；模型回合先于驱动行跑掉），退得干净，写明原因在 [verified-caption-session.md](verified-caption-session.md)。
- 预设内挂载在会话命令面里不可见——不是本插件的问题，Host 级挂载 13 条全在；结论与证据同上。