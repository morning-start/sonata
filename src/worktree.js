/**
 * Isolated worktrees for adversarial runs.
 *
 * Why this is code and not a persona instruction: creating a tree, replaying the working tree into
 * it, and removing it are deterministic steps with no judgement in them. Left to a model, the
 * failure mode is silent — a patch that never applied, or a tree left behind that the next run trips
 * over. Both look exactly like "the adversary found nothing".
 *
 * Layout: `.agents/worktrees/<run>-<lens>` — same volume as the repository, one rm away from clean,
 * and ignored by git.
 */
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const git = (repo, args) => execFileSync('git', args, {
  cwd: repo,
  encoding: 'utf8',
  stdio: ['ignore', 'pipe', 'pipe'],
  maxBuffer: 64 * 1024 * 1024,
}).trim()

export function worktreeRoot(repo) {
  return join(repo, '.agents', 'worktrees')
}

/** Drop registrations whose directories are gone; stale ones make `add` fail with a name clash. */
export function prune(repo) {
  try {
    git(repo, ['worktree', 'prune'])
  } catch {
    // A repo without worktrees yet cannot fail here in a way that matters.
  }
}

/**
 * Create a detached tree at `name`. Returns its path.
 *
 * Detached on purpose: a branch per adversary would let two runs push the same ref, and nothing here
 * ever commits.
 */
export function create({ repo, name, from = 'HEAD' }) {
  prune(repo)
  const path = join(worktreeRoot(repo), name)
  if (existsSync(path)) throw new Error(`worktree already exists: ${path}`)
  git(repo, ['worktree', 'add', '--detach', path, from])
  return path
}

/**
 * Replay the caller's uncommitted work into a tree.
 *
 * Tracked changes go through a binary patch (`--binary` so no file is silently dropped); untracked
 * files are copied by hand because git cannot patch what it does not know. Without this the
 * adversary reviews a commit, not the change you are about to merge.
 */
export function replayWorkingTree({ repo, path }) {
  const patch = join(worktreeRoot(repo), `replay-${Date.now()}.patch`)
  const diff = execFileSync('git', ['diff', '--binary', 'HEAD'], {
    cwd: repo,
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
  })
  if (diff.trim()) {
    mkdirSync(worktreeRoot(repo), { recursive: true })
    writeFileSync(patch, diff)
    try {
      git(path, ['apply', '--binary', patch])
    } catch (error) {
      throw new Error(`could not replay the working tree into ${path}: ${error.message}`)
    }
  }

  const untracked = git(repo, ['ls-files', '--others', '--exclude-standard'])
  const copied = []
  for (const rel of untracked.split('\n').filter(Boolean)) {
    const source = join(repo, rel)
    const target = join(path, rel)
    if (!existsSync(source)) continue
    mkdirSync(join(target, '..'), { recursive: true })
    writeFileSync(target, readFileSync(source))
    copied.push(rel)
  }
  return { patched: Boolean(diff.trim()), copied }
}

/** Remove one tree, whatever state it is in. Never throws: a leaked tree is worse than a log line. */
export function remove({ repo, path }) {
  try {
    git(repo, ['worktree', 'remove', '--force', path])
  } catch {
    // Fall through to prune: the registration may already be gone while the directory is not.
  }
  prune(repo)
  return !existsSync(path)
}

/** Everything this module created, so a crashed run can be swept by name rather than by guess. */
export function listManaged(repo) {
  try {
    return git(repo, ['worktree', 'list', '--porcelain'])
      .split('\n')
      .filter((line) => line.startsWith('worktree '))
      .map((line) => line.slice('worktree '.length))
      // git prints forward slashes on every platform; join() would hand back backslashes on Windows.
      .filter((path) => path.replace(/\\\\/g, '/').includes('.agents/worktrees'))
  } catch {
    return []
  }
}