# 写一个 change：让「什么算做完」可以被批

Source: the change format is OpenSpec's (`openspec/AGENTS.md`, MIT) — proposal + delta + design + tasks,
delta 三态 ADDED/MODIFIED/REMOVED, 每条 Requirement 至少一个 Scenario。我们只取格式，不取它的命令数量。

这份材料给两个角色共用：`/sonata-spec` 写它，`/sonata-caption` 执行时读它。写在 `shared/` 而不是某一份
references 里，是因为**写的人和做的人必须看到同一条验收标准**；两份副本一定会在第三次修改时分叉。

## 一个 change 由四份文件组成

```
docs/spec/changes/<change-id>/
  proposal.md    为什么做，改哪些能力，不做什么
  design.md      怎么实现，取舍在哪，被否掉的方案
  tasks.md       可勾选的工作项，一项一个门禁
  specs/<能力>.md  delta：ADDED / MODIFIED / REMOVED 三段
```

`change-id` 起名规则：动词短语、小写连字符，能让人不打开文件就知道在做什么（`review-mark`、`import-batch`）。

## delta 的三态，只有一个区别

| 段 | 含义 | 必带 |
| --- | --- | --- |
| `ADDED` | 新增行为 | 至少一个 Scenario |
| `MODIFIED` | 改变已有行为 | **`<!-- was: 旧文 -->`**——没有它，批的人不知道你改了什么 |
| `REMOVED` | 删除行为 | 一句理由 |

`MODIFIED` 的旧文注释在归档时会被丢掉（`src/spec-check.js` 的 `cleanBody`）：它是给评审看的，进了基线就是悬空引用。

## 一条 Requirement 的最低形状

```markdown
### Requirement: 复核标记
系统 SHALL 记录谁在什么时间复核了这条数据，并在导出中带出。

#### Scenario: 复核后导出
- **WHEN** 复核人对一条数据点了「复核」
- **THEN** 导出里的该行带出复核人与时间
```

四条判据，机器会查（`src/spec-check.js`）：

1. 有 `SHALL`/`MUST`/`SHOULD`，写的是行为不是实现；
2. 至少一个 `#### Scenario:`；
3. 每个 Scenario 都有 `WHEN` 和 `THEN`；
4. 名字不与已有 spec 重复——重复说明你该写 `MODIFIED`。

## 什么算「可验收」

一条 Requirement 可验收，指的是**有人能不看代码就判定它成立与否**：

- 能，因为它有一个入口点（一个命令、一个按钮、一个导出字段）；
- 不能，因为它写的是内部结构（「用策略模式重构」不是 Requirement，那是 design 的内容）。

判据：**把 Requirement 念给一个不会写代码的人，他能说「我点了这个，看到那个，就算对」吗？**

## 什么时候不写 change

- 需求已被现有 spec 覆盖 → 直接说「已覆盖，不用改」；
- 其实是两件独立的事 → 两个 change-id，不要合并；
- 太含糊没法测 → 回去问一个最小的问题，不要用 change 的篇幅掩盖没想清楚。

这三种情况都是**合法的输出**，不是失败。写一份没人能批的 change，比不写更贵。