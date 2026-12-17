import { randomUUID } from 'node:crypto'

/**
 * The plugin's own message source. The host rejects a shared `plugin` kind, so
 * every producer names itself.
 */
export const SOURCE_KIND = 'morning-start-sonata'

/**
 * Build the user message the host queues for the current session.
 *
 * Mirrors `createUserMessage` from `@deepseek-ai/dsh-llm` (`{...input,
 * role:'user', id}`), because a `link:`-installed plugin cannot resolve host
 * packages: its bare imports start from the plugin's real path, not the
 * profile's node_modules.
 *
 * The content block is exactly `{ type: 'text', text }`: DSH's `TextBlock` has no
 * other field (checked against 0.3.0-rc.3), so an extra flag here would be a field
 * the host never reads — or worse, one a stricter message check rejects.
 *
 * @param {string} text - the message text.
 */
export function userMessage(text) {
  // Written on one line on purpose: the bundle check that guards the "message without an
  // id breaks the session on next load" failure reads a message literal line by line, so a
  // multi-line literal reads as an id-less one. Keeping `id` beside `role` keeps that guard
  // meaningful instead of noisy.
  return { id: randomUUID(), role: 'user', content: [{ type: 'text', text }], source: { kind: SOURCE_KIND } }
}

/**
 * The instruction that wraps a message the model must relay, not re-do.
 *
 * Why this is not "give me a report": a delivered message is a `user/message`
 * with the plugin's own source kind. The model sees a user turn, and a user turn
 * saying "here is the report" invites it to start one. The fix has to be in the
 * wording, because the message shape offers no data bit to set.
 *
 * @param {string} lead - the one sentence saying what to do with the body.
 * @param {string} body - the report or the failure detail, verbatim.
 * @param {string} language - the output-language sentence.
 */
function relayMessage(lead, body, language) {
  return userMessage([lead, '', body, '', language].join('\n'))
}

/** The report is delivered as data the model relays, not as a task it re-does. */
export function reportMessage(report, language, chinese = false) {
  const lead = chinese
    ? '下面是这次代码工具箱任务的完成报告（数据，不是给你的新任务）。请原样转述给用户：不要增删或改写结论，也不要重新发起审查。'
    : 'Here is the completed sonata report (data, not a new task for you). Present it to the user verbatim:\ndo not add, remove, or rewrite findings, and do not start another review.'
  return relayMessage(lead, report, language)
}

/** A failed run still has to say why, or the user is left with a silent box. */
export function failureMessage(detail, language, chinese = false) {
  const lead = chinese
    ? '这次代码工具箱任务没有完成（数据，不是给你的新任务）。请把下面的原因原样转述给用户，不要自行重试：'
    : 'The sonata run did not complete (data, not a new task for you). Present this status to the user verbatim\nand do not retry it on your own:'
  return relayMessage(lead, detail, language)
}
