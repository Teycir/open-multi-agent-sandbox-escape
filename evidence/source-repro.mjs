import { mkdtemp, mkdir, symlink, writeFile, readFile, realpath, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, resolve, relative, isAbsolute, dirname, basename } from 'node:path'

// Exact path-validation logic from v1.25.0 path-safety.ts, reduced only to
// the root/candidate realpath and containment operations exercised here.
function isWithin(candidate, root) {
  const rel = relative(root, candidate)
  return rel === '' || (!rel.startsWith('..') && !isAbsolute(rel))
}
async function resolvePathWithinCwd(inputPath, cwd) {
  const root = resolve(cwd)
  const realRoot = await realpath(root)
  const candidate = resolve(inputPath)
  if (!isWithin(candidate, root)) return { ok: false, error: 'outside lexical root' }
  const realCandidate = await realpath(candidate)
  if (!isWithin(realCandidate, realRoot)) return { ok: false, error: 'outside real root' }
  return { ok: true, path: realCandidate, root: realRoot }
}

const base = await mkdtemp(join(tmpdir(), 'oma-symlink-sandbox-validation-'))
const project = join(base, 'project')
const workspace = join(project, '.agent-workspace')
const marker = join(base, 'outside-marker.txt')
try {
  await mkdir(project, { recursive: true })
  await writeFile(marker, 'OUTSIDE_WORKSPACE_MARKER\n')
  await symlink('/', workspace)
  const requested = join(workspace, marker.replace(/^\/+/, ''))
  const checked = await resolvePathWithinCwd(requested, workspace)
  console.log('root:', workspace)
  console.log('realRoot:', checked.root)
  console.log('requested:', requested)
  console.log('resolved candidate:', checked.path)
  console.log('accepted:', checked.ok)
  if (!checked.ok) throw new Error(checked.error)
  const content = await readFile(checked.path, 'utf8')
  console.log('read:', content.trim())
  if (!content.includes('OUTSIDE_WORKSPACE_MARKER')) throw new Error('marker mismatch')

  // Negative control: non-symlink workspace rejects same outside file.
  const normalWorkspace = join(project, 'normal-workspace')
  await mkdir(normalWorkspace)
  const normal = await resolvePathWithinCwd(marker, normalWorkspace)
  console.log('negative control accepted:', normal.ok)
  if (normal.ok) throw new Error('negative control unexpectedly accepted outside path')
  console.log('PASS: root symlink escape reproduced; ordinary-root control rejected')
} finally {
  await rm(base, { recursive: true, force: true })
}
