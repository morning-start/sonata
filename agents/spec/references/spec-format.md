# The four files, in full

Source: the folder and delta shape come from [OpenSpec](https://github.com/Fission-AI/OpenSpec)
(MIT). The wording here is ours; the grammar is theirs.

## `proposal.md`

```markdown
# <change title>

## Why
<2–4 sentences: the situation today and what it costs. A person who was not in the conversation
must be able to agree with this paragraph.>

## What changes
- <observable change, one line>
- <observable change, one line>

## Impact
<who is affected, and what has to happen at rollout: a migration, a flag, a doc update. "None" is
an allowed answer and a suspicious one.>
```

## `specs/<capability>.md`

This is the **delta**, not the full spec. The full text lives in `docs/spec/specs/<capability>.md`
and is updated when the change is archived.

```markdown
## ADDED Requirements

### Requirement: <name>
The system SHALL <observable behaviour>.

#### Scenario: <name>
- **WHEN** <trigger>
- **THEN** <observable result>

## MODIFIED Requirements

### Requirement: <existing name>
<the new text>

<!-- was: <the exact text being replaced> -->

## REMOVED Requirements

### Requirement: <existing name>
Reason: <why it is gone, and what proves nothing depends on it>
```

Order inside a file is fixed: ADDED, then MODIFIED, then REMOVED. Only include the sections the
change actually touches — an empty `## REMOVED Requirements` heading reads as "we considered
removing something", which is noise.

## `design.md`

```markdown
# Design: <change title>

## Approach
<one paragraph, the shape of the solution>

## Alternatives rejected
- <option>: rejected because <reason a reviewer could disagree with>

## What breaks
<the behaviour, caller, or assumption this change invalidates. If nothing, say why that is true.>
```

The `Alternatives rejected` section is the one reviewers read. "Did nothing else come to mind" is
the failure mode; two real options and a reason is the bar.

## `tasks.md`

```markdown
# Tasks

- [ ] <one verifiable step>
- [ ] <one verifiable step, blocked by the previous one>
- [ ] <the step that proves the requirement's first scenario>
```

Each task is one session's work at most, and at least one task has to *prove* something rather than
"write the code". A checklist of file names is not a plan: it cannot tell anyone when the change is
done.

## Capability naming

`specs/<capability>.md` — `capability` names a surface the product owns (`theme`, `checkout`,
`batch-read`), not a layer (`api`, `utils`). If two changes both touch the same capability, they
edit the same file; that is what makes conflicts visible.
## The shared authoring note

Two roles have to see the same definition of done — the one that writes the change and the one that
builds it — so the method lives in `../../../shared/spec-authoring.md`: the four files, the three
delta states, what a requirement must carry, and the three cases where writing no change is the right
answer. Read it before drafting; the format below is only the mechanical part.
## 续写、全树核对、上手索引（三条规则，不是三个命令）

**1. 续写。** 重跑 `/sonata-spec <同一个 change-id>` 就是续写。先读那四份文件与它的 delta，**只补不覆盖**：
已经批过的 Requirement 不要重写，把它当成约束。在 `proposal.md` 末尾记一行「续写于第 N 次（日期）」，
并写清这次补的是什么。写不全就停在那里——半成品留在盘上比推倒重来便宜。

**2. 全树核对。** `/sonata-spec verify` **不带 id** 时，核的是整棵 `specs/`：每条 Requirement 还成立吗？
输出三态（holds / drifted / cannot tell）+ `file:line`，**只报不改**。这是防规格式腐烂（spec rot）的入口：
单个 id 的 verify 回答「这次改动落地了吗」，全树核对回答「这棵树还记得现在的代码吗」。

**3. 上手索引。** 每次归档后刷新 `docs/spec/specs/README.md`：有哪几个能力文件、各自一句话、最近一次
归档的日期与 change-id。它是**文档不是命令**——新人（或新会话）先读它，就知道这棵树有多大、从哪看起。