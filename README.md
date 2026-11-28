# OMA sandbox-root symlink escape — proof pack

**Target:** `open-multi-agent/open-multi-agent`, `@open-multi-agent/core`  
**Candidate:** Built-in filesystem sandbox accepts a symlink as its root and then treats the symlink target as the security boundary.  
**Status:** Source-confirmed and package-native reproduced against published `@open-multi-agent/core` packages `1.21.3` and `1.25.0`. This is a vulnerability candidate; no CVE ID has been assigned. Submitted to VulnCheck on 2026-11-28, tracking ID `8f436f9b-0207-4de9-ab64-2a42e7b76985`; receipt acknowledged and logged for review.

## Contents

- [Timeline](#timeline)
- [Finding](#finding)
- [Why this is a distinct candidate](#why-this-is-a-distinct-candidate)
- [Package-native validation](#package-native-validation)
- [Reproduce locally](#reproduce-locally)
- [Attack conditions and impact](#attack-conditions-and-impact)
- [What is and is not independently verifiable here](#what-is-and-is-not-independently-verifiable-here)
- [Repository contents](#repository-contents)
- [CVE posture](#cve-posture)
- [Suggested remediation](#suggested-remediation)

## Timeline

All times are UTC. Each row points at the artifact in this pack that records it; nothing here is dated from memory. The public repository is itself part of the record: it stayed private until the VulnCheck submission was filed.

| Date (UTC) | Event | Source |
|---|---|---|
| 2026-10-09 | `1.21.2` published to npm — last release in the `CVE-2026-108600` affected range | npm registry metadata |
| 2026-10-16 | `1.21.3` published; the third-party advisory for `CVE-2026-108600` names it as the fix release, yet the root-symlink variant is present in it | npm registry; `cve-submission/range-verification.md` |
| 2026-10-23 → 2026-11-13 | `1.22.0`, `1.23.0`, `1.24.0` published with an identical `path-safety.ts` blob — source-sampled only, not executed | `cve-submission/range-verification.md` |
| 2026-11-22 10:33 | `1.25.0` published — latest release at the time of the audit | npm registry |
| 2026-11-24 00:55 | `1.25.0` installed package-native from the downloaded tarball; install log captured | `evidence/package-native-install.log` |
| 2026-11-24 00:58 | First `1.21.3` package-native run (single control; superseded by the 01:40 run) | `evidence/package-native-repro-1.21.3.log` |
| 2026-11-24 01:12 | Compiled `path-safety.js` and `grants.js` hashes compared across both tarballs: byte-identical | `evidence/compiled-implementation-hashes.txt` |
| 2026-11-24 01:26 | Supply path verified: a tracked `.agent-workspace` symlink is not excluded by the `.gitignore` pattern (git 2.43.0) | `evidence/git-tracked-symlink-check.log` |
| 2026-11-24 01:40 | Canonical run: both bundled versions installed from the bundled file, three controls pass, `VULNERABLE` on both | `evidence/package-native-bundled-run.log` |
| 2026-11-24 01:54 | Disclosure email sent to the maintainer address named in `.github/SECURITY.md`, with `open-multi-agent-cve-v6-submission.zip` attached | [`cna/vendor-notice-20261124T015427Z.eml`](cna/vendor-notice-20261124T015427Z.eml) |
| 2026-11-24 20:38 | MIT license added; the original pack ends at commit `fd08da4` | `git log` |
| 2026-11-28 11:35 | VulnCheck submission filed from this pack; tracking ID `8f436f9b-0207-4de9-ab64-2a42e7b76985` | [`cna/vulncheck-acknowledgement-20261128.md`](cna/vulncheck-acknowledgement-20261128.md) |
| 2026-11-28 | VulnCheck acknowledged receipt — "logged for review", investigation pending. No CVE ID assigned | [`cna/vulncheck-acknowledgement-20261128.md`](cna/vulncheck-acknowledgement-20261128.md) |
| 2026-11-28 | Report repository made public — **a manual visibility change by the reporter, made only after the VulnCheck form was submitted**; nothing was published automatically. The repo was private for the whole audit and the vendor correspondence, so none of this pack existed publicly before the submission | GitHub repository visibility; reporter |

The vendor notice went to `jack@yuanasi.com` from `teycir@protonmail.com` (message ID `<RbuuOQBjPHODoz38VIVpw85FYg5wBNusKGTA9BuRRVuVKbmyjJXwSyoNnhxBU0gbKdV16zxOeQNNhmE8gjtX0Yd1bjrVcDGEBZu4jOq9GxA=@protonmail.com>`). At the time of sending, that email stated the finding had not been published anywhere else. No reply is recorded in this pack. The email predates the license commit, so the attached `v6` bundle is the pack as of commit `b431183` — it does not contain `LICENSE`, this timeline, or the copy of the email itself.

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
- `cna/vendor-notice-20261124T015427Z.eml` — the disclosure email as sent, with headers, body and attachment name; linked from the [timeline](#timeline).
- `cna/vulncheck-acknowledgement-20261128.md` — the VulnCheck receipt acknowledgement, transcribed from the email (no `.eml` archived).
- `cna/vulncheck-submission.md` — the answer given to each submission-form field, so the filing can be reproduced.
- `SHA256SUMS.txt` — integrity hashes for every file in the pack except itself.

## CVE posture

This is a package-native reproduced vulnerability candidate, not an assigned CVE. Before public disclosure, send it through the project's security contact and ask the CNA/maintainer to assess whether it is distinct from `CVE-2026-108600`.

## Suggested remediation

Reject a symlink at the sandbox root before accepting it as the root (use `lstat`, not `stat`). More robustly, define the trust anchor independently of the potentially attacker-controlled workspace entry and enforce descriptor-relative resolution beneath that anchor.
