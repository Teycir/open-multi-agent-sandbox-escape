# OMA sandbox-root symlink escape — proof pack

**Target:** `open-multi-agent/open-multi-agent`, `@open-multi-agent/core`  
**Candidate:** Built-in filesystem sandbox accepts a symlink as its root and then treats the symlink target as the security boundary.  
**Status:** Source-confirmed and package-native reproduced against published `@open-multi-agent/core` packages `1.21.3` and `1.25.0`. This is a vulnerability candidate; no CVE ID has been assigned.

## Finding

If a repository supplies `.agent-workspace` as a symlink to `/`, OMA resolves that symlink as the sandbox root. The built-in `file_read` tool can then accept a path lexically beneath `.agent-workspace` whose real target is an arbitrary host path. The PoC reads only a marker file created in its own temporary directory.

## Why this is a distinct candidate

The existing `CVE-2026-108600` is publicly described (per the advisory text reviewed during this audit; not independently re-verified here) as `file_write` through attacker-planted dangling symlinks in versions 1.5.0–1.21.2. This candidate concerns the sandbox root itself and read-only `file_read`; package-native runs reproduced it in 1.21.3 and 1.25.0. The mechanics and tested releases differ, but a CNA may still decide that it is related to, or covered by, the earlier issue.

## Package-native validation

Both published tarballs are included: `package-tarball/open-multi-agent-core-1.25.0.tgz` and `package-tarball/open-multi-agent-core-1.21.3.tgz`. Their SHA-256 values are in `package-tarball/SHA256SUMS.txt`; both npm SRI values match the registry metadata recorded at fetch time. `evidence/compiled-implementation-hashes.txt` shows the compiled `path-safety.js` and `grants.js` are byte-identical in the two tarballs, i.e. the same vulnerable code in both executed versions.

The package-native PoC passed against `1.25.0` and `1.21.3`: in both runs the vulnerable case returned `OUTSIDE_WORKSPACE_MARKER`, and three controls passed — an absolute outside path was rejected (`CONTROL-A`), the same relative suffix inside a real workspace returned only the inside marker (`CONTROL-B1`), and the same suffix in an empty workspace did not return the outside marker (`CONTROL-B2`).

See:
- `evidence/package-native-bundled-run.log` — both versions, installed and executed from the bundled tarballs.
- `evidence/package-native-validation.md` — `1.25.0` package-native run, tarball hash and output.
- `evidence/package-native-repro-1.21.3.log` — historical single-control `1.21.3` run (superseded by the bundled-run log).
- `cve-submission/range-verification.md` — exact source tags and tested-version limits.

The intervening tags `v1.22.0`, `v1.23.0`, and `v1.24.0` have identical `path-safety.ts` source blobs but were not separately installed and executed. Do not describe those versions as runtime-tested.

## Reproduce locally

Use Node.js 20+ on a POSIX host that supports symlinks. In a fresh test directory, install the pinned package and copy `cve-submission/pocs/repro.mjs` into that directory:

```bash
mkdir oma-root-symlink-test && cd oma-root-symlink-test
npm init -y
npm install @open-multi-agent/core@1.25.0
# Copy cve-submission/pocs/repro.mjs here as repro.mjs.
node repro.mjs
```

Expected output includes:

```text
CONTROL-A: ordinary workspace rejected an absolute outside path
CONTROL-B1: same relative suffix inside an ordinary workspace returned INSIDE_WORKSPACE_MARKER
CONTROL-B2: same relative suffix in an ordinary workspace did NOT return the outside marker
VULNERABLE: file_read returned OUTSIDE_WORKSPACE_MARKER
```

The PoC creates and removes only its own temporary files. It does not read real credentials or modify host files outside its temporary directory.

## Attack conditions and impact

A victim must use a repository/workspace containing the symlink, run OMA with the default or otherwise attacker-controlled workspace root, and be induced to invoke `file_read` on a path under that root. Files readable by the OMA process but outside the intended workspace may be disclosed to the agent and its model context/provider. This is not an OS privilege escalation and does not bypass operating-system permissions.

## What is and is not independently verifiable here

- Bundle-verifiable: both tarballs, their hashes, and the compiled implementation inside them.
- Log-backed: the runtime results (environment, `npm ls`, stdout, exit codes recorded verbatim).
- Session-recorded only: per-tag source blob SHAs, and the `CVE-2026-108600` description.
- Not claimed: runtime behaviour of `1.22.0`–`1.24.0`, and behaviour of any version outside `1.21.3`–`1.25.0`.

No numeric CVSS score or vector is asserted in this pack. Severity is stated qualitatively (impact depends on whether the process can read a genuinely sensitive file, and on `UI:R`), so the CNA can score it on agreed facts.

## Repository contents

- `cve-submission/advisory.md` — maintainer/CNA advisory draft.
- `cve-submission/report.md` — source-to-sink analysis, threat model, scope and limitations.
- `cve-submission/attack-path-simple.md` — plain-language attack narrative.
- `cve-submission/range-verification.md` — release tags and tested-version limits.
- `cve-submission/pocs/repro.mjs` — package-native reproduction.
- `evidence/source-snippets.md` — relevant source excerpts and blob hashes.
- `evidence/source-validation.md` — historical source-only validation record, superseded for runtime status by package-native evidence.
- `evidence/package-native-bundled-run.log` — canonical package-native evidence for both tested versions (install provenance, three controls, stdout). `package-native-validation.md` and the per-version `package-native-repro*.log` files are the earlier, narrower runs.
- `package-tarball/` — exact published `1.25.0` and `1.21.3` tarballs plus npm pack metadata for each.
- `SHA256SUMS.txt` — integrity hashes for the proof-pack files.

## CVE posture

This is a package-native reproduced vulnerability candidate, not an assigned CVE. Before public disclosure, send it through the project's security contact and ask the CNA/maintainer to assess whether it is distinct from `CVE-2026-108600`.

## Suggested remediation

Reject a symlink at the sandbox root before accepting it as the root (use `lstat`, not `stat`). More robustly, define the trust anchor independently of the potentially attacker-controlled workspace entry and enforce descriptor-relative resolution beneath that anchor.
