# Source evidence (tag `v1.25.0`)

Repository: `open-multi-agent/open-multi-agent`  
Package: `@open-multi-agent/core`  
`packages/core/src/tool/built-in/path-safety.ts` blob SHA (also identical in tags v1.21.3–v1.24.0): `3f9955afb70ec2250f2e55f09c013c7f573071a4`

## Default workspace root

```ts
export const DEFAULT_WORKSPACE_DIRNAME = '.agent-workspace'

export function defaultWorkspaceDir(): string {
  return resolve(process.cwd(), DEFAULT_WORKSPACE_DIRNAME)
}
```

## Root is resolved by following symlinks

```ts
const root = resolve(context.cwd ?? defaultWorkspaceDir())
let realRoot: string
try {
  realRoot = await realpath(root)
```

There is no preceding `lstat(root)` / `isSymbolicLink()` rejection.

## Candidate containment check

```ts
const candidate = resolve(inputPath)
if (!isWithin(candidate, root)) {
  return outsideRoot(candidate, realRoot)
}

let realCandidate: string
try {
  realCandidate = await realpathTolerant(candidate, { hops: 0 })
} catch (err) {
  // error handling
}

if (!isWithin(realCandidate, realRoot)) {
  return outsideRoot(candidate, realRoot)
}
return { ok: true, path: realCandidate, root: realRoot }
```

When `realRoot` is `/`, `isWithin('/tmp/marker', '/')` is true.

## File-read sink

`packages/core/src/tool/built-in/file-read.ts`:

```ts
const safePath = await resolvePathWithinCwd(input.path, context)
if (!safePath.ok) return { data: safePath.error, isError: true }
const buffer = await readFile(safePath.path)
```

File-read returns the file contents to the caller as numbered text.

## Read-only preset

`packages/core/src/tool/grants.ts`:

```ts
export const TOOL_PRESETS = {
  readonly: ['file_read', 'grep', 'glob'],
  readwrite: ['file_read', 'file_write', 'file_edit', 'grep', 'glob'],
  full: ['file_read', 'file_write', 'file_edit', 'grep', 'glob', 'bash'],
}
```

## Agent default cwd

`packages/core/src/agent/agent.ts` sets the default cwd to `defaultWorkspaceDir()` when `AgentConfig.cwd` is undefined. The orchestrator also defaults `defaultCwd` to `defaultWorkspaceDir()`.
