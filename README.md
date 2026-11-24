# OMA sandbox-root symlink escape — proof pack

**Target:** `open-multi-agent/open-multi-agent`, `@open-multi-agent/core`  
**Candidate:** Built-in filesystem sandbox accepts a symlink as its root and then treats the symlink target as the security boundary.  
**Status:** Source-confirmed on tagged releases and **package-native confirmed** against the published `@open-multi-agent/core@1.25.0` npm tarball (see `evidence/package-native-validation.md`). Do not describe this as an assigned CVE.

## Finding in one sentence

If a repository supplies `.agent-workspace` as a symlink to `/`, OMA resolves that symlink as the sandbox root; `file_read` then accepts paths lexically beneath `.agent-workspace` whose real targets are arbitrary host paths.

## Why this is a distinct candidate

The existing `CVE-2026-108600` covers `file_write` through attacker-planted dangling symlinks in versions 1.5.0–1.21.2. This candidate is different in the affected code path and release range:

- It concerns the **sandbox root itself**, not a symlink encountered in a file path.
- It is reproducible in source tagged `v1.21.3` through `v1.25.0` (sampled tags; see `cve-submission/range-verification.md`).
- It affects read-only `file_read`, so no write approval or consequential-tool grant is needed.
- The root-symlink case is not covered by the existing dangling-leaf-symlink fix.

A CNA may still consider this related to the earlier sandbox symlink issue. The report explicitly distinguishes the mechanics and affected versions; the CNA makes the final scope/duplication decision.

## Obtain the exact package tarball for validation

The pinned tarball used for package-native validation is reproducible with:

```bash
bash scripts/fetch-package-tarball.sh
```

This downloads the pinned `@open-multi-agent/core@1.25.0` tarball into `package-tarball/`, records npm metadata and computes its SHA-256. Upload `package-tarball/open-multi-agent-core-1.25.0.tgz` to the ChatGPT conversation. Full instructions and manual alternatives are in `PACKAGE-TARBALL-INSTRUCTIONS.md`.

Do not substitute `latest` or a different version. `npm pack` only downloads the archive; it does not install or execute it.

## Reproduce against the published package

For an independent local run, use Node.js 20+ on a POSIX host that supports symlinks. In a fresh test directory, install the pinned version, copy `cve-submission/pocs/repro.mjs` into it, and run `node repro.mjs`:

```bash
mkdir oma-root-symlink-test && cd oma-root-symlink-test
npm init -y
npm install @open-multi-agent/core@1.25.0
# Copy cve-submission/pocs/repro.mjs here as repro.mjs.
node repro.mjs
```

The PoC imports the exported `fileReadTool` from the published package, sets up a temporary project with `.agent-workspace -> /`, and asks `file_read` to read a harmless marker file located outside the workspace. It also runs a normal-directory negative control, which should be rejected.

Expected vulnerable result:

```text
VULNERABLE: file_read returned OUTSIDE_WORKSPACE_MARKER
```

Expected negative control:

```text
CONTROL: normal workspace rejected the outside path
```

The PoC creates and removes only its own temporary files. It does not read real credentials or modify host files outside its temporary directory.

## Repository contents

- `cve-submission/advisory.md` — concise maintainer/CNA advisory draft.
- `cve-submission/report.md` — source-to-sink analysis, threat model, scope and limitations.
- `cve-submission/attack-path-simple.md` — plain-language attack narrative.
- `cve-submission/range-verification.md` — release tags and known limits.
- `cve-submission/pocs/repro.mjs` — package-native reproduction script.
- `PACKAGE-TARBALL-INSTRUCTIONS.md` — steps to fetch and provide the exact published npm archive.
- `scripts/fetch-package-tarball.sh` — pinned tarball download and SHA-256 helper.
- `evidence/source-snippets.md` — relevant source excerpts and blob hashes.
- `evidence/source-validation.md` — source-level validation and outstanding runtime check.
- `MANIFEST.txt` — submission inventory.
- `SHA256SUMS.txt` — integrity hashes.

## Current proof status

**Package-native confirmed:** the shipped `fileReadTool` from `@open-multi-agent/core@1.25.0` (tarball SHA-256 `c0a722045bb4e52d5830706d174d128526da32bd0d56914a32d02a3ad982a515`) returned an out-of-workspace marker when `.agent-workspace` was a symlink to `/`, while the ordinary-workspace negative control was rejected. The same PoC also reproduces against `@open-multi-agent/core@1.21.3` (lower bound of the claimed range; registry integrity recorded in `evidence/package-native-repro-1.21.3.log`). Verbatim output, versions and hashes in `evidence/package-native-validation.md`. Earlier source-level reproduction is retained in `evidence/sandbox-execution-validation.md`.

**Previous status (superseded):** source-confirmed only; npm registry access timed out before the tarball could be installed.


1. The exact `path-safety.ts` blob is present in tags `v1.21.3`, `v1.22.0`, `v1.23.0`, `v1.24.0`, and `v1.25.0`.
2. In that implementation, `realRoot = await realpath(root)` follows a symlink at the root.
3. The candidate path is first constrained lexically under the unresolved root, then resolved; the final containment check compares the resolved candidate against the already-resolved root. If the root symlink points to `/`, any host path is inside that real root.
4. `file_read` uses the returned path directly with `readFile()`.
5. The package exports `fileReadTool`; `readonly` preset includes `file_read`.
6. The package-native PoC is provided. It still needs to be run against the actual npm tarball before calling the exploit end-to-end confirmed.

## Recommended remediation

For the default workspace, reject a symlink at the sandbox root before accepting it as the root (use `lstat`, not `stat`). More generally, define the trust anchor independently of the potentially attacker-controlled workspace entry and enforce descriptor-relative resolution beneath that anchor. Do not simply compare a candidate against a root whose identity was itself selected by following an untrusted symlink.
