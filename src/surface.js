/**
 * Render one role's declared surface as a block the persona carries with it.
 *
 * Why generated instead of hand-written into each `AGENTS.md`: the table in `index.js` is the single
 * source, and ten copies drift the first time a role changes shape. Why in the persona at all: the
 * table only masks spawned children, so for an in-session command this paragraph is the boundary
 * the model actually reads.
 */
export function describeSurface(surface) {
  const tools = surface.tools.length ? surface.tools.join(', ') : 'none'
  const writes = surface.writes.length ? surface.writes.join(', ') : 'nothing — this role is read-only'
  const dispatch = surface.spawns ? 'yes — at most 3 children per wave' : 'no'
  const skills = surface.skills.length ? surface.skills.join(', ') : 'none in particular'

  return [
    '',
    '## Your surface in this build',
    '',
    `- Tools you can see: ${tools}`,
    `- Paths you may write: ${writes}`,
    `- Dispatch subagents: ${dispatch}`,
    `- Skills worth loading: ${skills}`,
    '',
    'Spawned children are masked to that tool list and the tests assert this table, so treat it as a',
    "boundary rather than a suggestion. An in-session command still runs with the session's own",
    'tools — which is why you keep the boundary yourself: the host will not stop you.',
  ].join('\n')
}