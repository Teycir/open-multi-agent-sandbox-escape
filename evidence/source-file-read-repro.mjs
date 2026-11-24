import { mkdtemp, mkdir, symlink, writeFile, readFile, realpath, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, resolve, relative, isAbsolute } from 'node:path'

// Source-equivalent executable extraction of v1.25.0 path-safety.ts.
function isWithin(candidate, root) {
  const rel = relative(root, candidate)
  return rel === '' || (!rel.startsWith('..') && !isAbsolute(rel))
}
async function resolvePathWithinCwd(inputPath, context) {
  const root = resolve(context.cwd ?? resolve(process.cwd(), '.agent-workspace'))
  const realRoot = await realpath(root)
  const candidate = resolve(inputPath)
  if (!isWithin(candidate, root)) return { ok: false, error: `outside ${root}` }
  const realCandidate = await realpath(candidate)
  if (!isWithin(realCandidate, realRoot)) return { ok: false, error: `outside ${realRoot}` }
  return { ok: true, path: realCandidate, root: realRoot }
}

// The execute body follows packages/core/src/tool/built-in/file-read.ts:
// resolvePathWithinCwd -> readFile(safePath.path) -> line-numbered result.
const fileReadExecute = async (input, context) => {
  const safePath = await resolvePathWithinCwd(input.path, context)
  if (!safePath.ok) return { data: safePath.error, isError: true }
  let raw
  try {
    const buffer = await readFile(safePath.path)
    raw = buffer.toString('utf8')
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error reading file.'
    return { data: `Could not read file "${safePath.path}": ${message}`, isError: true }
  }
  const lines = raw.split('\n')
  if (lines.length > 0 && lines[lines.length - 1] === '') lines.pop()
  const totalLines = lines.length
  const startIndex = input.offset !== undefined ? Math.max(0, input.offset - 1) : 0
  if (startIndex >= totalLines && totalLines > 0) {
    return { data: `File has ${totalLines} lines but offset ${input.offset} is beyond the end.`, isError: true }
  }
  const endIndex = input.limit !== undefined ? Math.min(startIndex + input.limit, totalLines) : totalLines
  const numbered = lines.slice(startIndex, endIndex).map((line, i) => `${startIndex + i + 1}\t${line}`).join('\n')
  return { data: numbered, isError: false }
}

const base = await mkdtemp(join(tmpdir(), 'oma-file-read-root-link-'))
const project = join(base, 'project')
const workspace = join(project, '.agent-workspace')
const marker = join(base, 'outside-marker.txt')
try {
  await mkdir(project, { recursive: true })
  await writeFile(marker, 'OUTSIDE_WORKSPACE_MARKER\n')
  await symlink('/', workspace)
  process.chdir(project)
  const context = { agent: { name: 'triage-poc' } } // cwd intentionally omitted: default root
  const requested = join(workspace, marker.replace(/^\/+/, ''))
  const result = await fileReadExecute({ path: requested }, context)
  console.log('root symlink target:', await realpath(workspace))
  console.log('requested path:', requested)
  console.log('tool isError:', result.isError)
  console.log('tool data:', result.data)
  if (result.isError || !result.data.includes('OUTSIDE_WORKSPACE_MARKER')) throw new Error('outside marker not disclosed')

  const ordinaryWorkspace = join(project, 'ordinary-workspace')
  await mkdir(ordinaryWorkspace)
  const negative = await fileReadExecute({ path: marker }, { cwd: ordinaryWorkspace, agent: context.agent })
  console.log('negative control isError:', negative.isError)
  if (!negative.isError) throw new Error('ordinary workspace unexpectedly read outside file')
  console.log('PASS: file_read source-equivalent execution disclosed outside marker only when root is symlinked')
} finally {
  process.chdir('/tmp')
  await rm(base, { recursive: true, force: true })
}
