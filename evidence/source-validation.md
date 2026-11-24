# Source validation record

- Target source: `open-multi-agent/open-multi-agent`, tag `v1.25.0`.
- `packages/core/package.json` declares `@open-multi-agent/core` version `1.25.0`.
- `packages/core/src/tool/built-in/path-safety.ts` blob SHA: `3f9955afb70ec2250f2e55f09c013c7f573071a4`.
- Same blob SHA observed at tags `v1.21.3`, `v1.22.0`, `v1.23.0`, `v1.24.0`, `v1.25.0`.
- `file_read` implementation resolves through `resolvePathWithinCwd` and then reads `safePath.path`.
- `fileReadTool` is re-exported from the package root.
- `TOOL_PRESETS.readonly` includes `file_read`.
- Existing `CVE-2026-108600` affects `file_write` dangling symlink targets in versions 1.5.0–1.21.2; it does not describe a symlink used as the sandbox root.

## Executed source-logic reproduction

`path-resolution-repro.log` records a Node.js 22.16.0 reproduction of the exact root-realpath / candidate-realpath / containment sequence. It recovered a test marker outside the intended workspace. This confirms the path-resolution logic, but does not replace the package-native test.

## Runtime validation limitation

The npm registry request for the published package could not be completed in the audit environment. Therefore no package-native runtime output, npm tarball integrity, or binary hash is recorded here. `cve-submission/pocs/repro.mjs` is designed to perform that validation locally against the actual published package. Do not submit this pack as end-to-end confirmed until that run is captured.
