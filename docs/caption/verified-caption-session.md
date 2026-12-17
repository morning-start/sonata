# 会话级验证：`/sonata-caption` 连按两次

- 目的：一条具体事实——**同一个会话里第二次 `/sonata-caption` 不会再死在
  `prompt section "CODE_TOOLKIT_PROTOCOL" is already registered in this scope`**。这条错误在真实会话里出现过 4 次（2026-12-05，用户重试四次后放弃）。
- 环境：独立沙盒（DSH_HOME 在系统临时目录、自己的 profile 与工作区副本），插件以 `link:` 指向本仓库、Host 级 `- insert:` 挂载。模型走本机网关，key 只进进程环境（`apiKeyEnv`），不落配置文件。

## 结论（2026-12-16，DSH 0.3.0-rc.3）

同一会话、同一个 agent，连续执行两次 `/sonata-caption`：

| 轮次 | 结果 |
| --- | --- |
| 第 1 次 | `success` —「已装入 caption 循环：台账写到 …/docs/caption … 两条决策规则已装进系统提示 … 已替你在本会话开目标（最多 8 轮）」 |
| 第 2 次 | `success` —「caption 循环已在本次会话里，只补了任务 … 两条决策规则已装进系统提示 … 已把本会话的目标换成这次的（一个会话只保留一个目标）」 |

第二次拿到的是**正常回执**，不是 `prompt section ... already registered`。这正是修复要保住的形状。

## 怎么拿到的

Host 级探针行 + 一个会话：

1. 探针在会话的 Agent 出现后调 `ctx.commands.list(agent)`，确认命令面里有全部 13 条 `sonata-*`；
2. 同一个 agent 上连调两次 `ctx.commands.execute(agent, '/sonata-caption …')` —— 这是 Web UI 派发斜杠命令走的那一个入口；
3. 两次都 `kind: success`，`commandId` 依次递增（`cmd-…-1`、`cmd-…-2`）。

同一轮还顺带证明了另一件事：`agent/created` 在 0.3 上**仍然触发**（探针是挂在那个事件上拿到 agent 的）。这是插件给隔离子 agent 附加 persona 的唯一通道，所以这条证据不只是给 caption 用的。

会话是用宿主的 `session/create` 网关接口造的（`cwd` 指向沙盒工作区），不需要模型凭据。

## 0.3 与 0.2 的语义差别（决定这条修复还要不要留）

- **0.2.x**：同一 scope 里重复注册同名 section 会 **throw**，所以第二次 caption 整条命令失败、任务已经投出去却拿不到回执。
- **0.3.0-rc.3**：`@deepseek-ai/dsh-system-prompt` 的 `section()` 改成了「同名取最新注册」，不再抛错。

所以这处修复在两个版本上各有意义：0.2 上防崩溃，0.3 上防重复堆叠（插件仍然先 dispose 再注册，保证提示里只有一份规则）。

## 另一条同时拿到的结论：预设内挂载不生效

把 sonata 行追加到 `preset-standard` 末尾时，会话命令面只剩 `compact / feedback / goal / permission / plan`；Host 级挂载时 13 条全在。本插件是命令行工具箱，不属于某一个预设，所以 `dsh_plugin_check` 的 `patch-scope` 警告对本插件**不应采纳**。

## 历史：为什么早先没验到

早期三轮尝试都失败，记录在此以免重复踩：

1. `dsh --profile web --session-id <刚建的 id>` 直接挂住（60s+ 无输出、无退出）；
2. cwd 不一致时报 `was recorded in "…", not "…"`，说明采用会话是通的，挂住发生在之后的装配；
3. 把「保持宿主存活」交给模型回合时，回合真的开始跑，40–60s 内还没轮到驱动行。

单进程内复用同一插件实例时 disposer 还在，restart 场景根本不成立——所以早先那次「`ctx.commands.execute()` 成功」并不能证明修复有效。真正有效的证据是上面 0.3 的连按两次。

## 单测侧的守卫

`inject: a lost section disposer does not fail the command` 与
`inject: a section failure is reported, not swallowed with the receipt` 两条在去掉修复后变红（变异实验见台账条目 1）。
