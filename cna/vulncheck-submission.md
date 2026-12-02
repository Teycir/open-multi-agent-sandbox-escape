# VulnCheck submission — open-multi-agent sandbox-root symlink escape

Submission ID `8f436f9b-0207-4de9-ab64-2a42e7b76985`, filed 2026-11-28 11:35 and acknowledged as logged for review (see `vulncheck-acknowledgement-20261128.md`). Fields below are the values entered in the submission form, kept here so the submission can be reproduced.

## Vendor

Shenzhen YuanASI Technology Co., Ltd. (YuanASI) — npm `author` for the package, maintainer `jackchen_me`. The `open-multi-agent` GitHub organisation is the project namespace.

## Product

`@open-multi-agent/core`, versions 1.21.3 through 1.25.0. Node.js 20+ on a POSIX host with symlink support; default workspace configuration (`.agent-workspace` under the process cwd); the read-only `file_read` tool.

- npm: https://www.npmjs.com/package/@open-multi-agent/core
- source: https://github.com/open-multi-agent/open-multi-agent

## Vulnerability type

Improper Link Resolution Before File Access (CWE-59), sandbox escape with confidentiality impact; CWE-22 possible.

## Description

The built-in filesystem sandbox resolves its root with `realpath()` and then treats the resolved target as the containment boundary, without rejecting a symlink at the root itself. A repository that ships `.agent-workspace` as a symlink to `/` makes `realRoot` equal `/`, so any path requested beneath `.agent-workspace` resolves to a host path that still passes `isWithin(realCandidate, realRoot)`. `file_read` then reads it; `TOOL_PRESETS.readonly` includes `file_read`, so neither `bash`, write access, nor consequential-tool approval is required.

## Impact

A hostile repository can make an agent read files the OMA process is permitted to read but which lie outside the intended workspace — `.env` files, SSH keys, cloud credentials — and surface them into model context. The effective boundary remains the OS permissions of the OMA process: this is not privilege escalation.

## Tested versions

| Version | Bundled tarball SHA-256 | Result |
|---|---|---|
| 1.25.0 | `c0a722045bb4e52d5830706d174d128526da32bd0d56914a32d02a3ad982a515` | VULNERABLE |
| 1.21.3 | `f19e41362014a3d8dad140dee8007f5cb9e2c9b2f5ac9fac8778033478fd153a` | VULNERABLE |

Environment: Linux 6.14.0-37-generic, Node v24.18.0, npm 11.16.0. Not tested: 1.22.0–1.24.0 (identical `path-safety.ts` blob only), 1.26.0, and anything outside 1.21.3–1.25.0.

## Reproduction

`npm install @open-multi-agent/core@1.25.0`, copy `cve-submission/pocs/repro.mjs` into the directory, run `node repro.mjs`. Expected: `CONTROL-A`, `CONTROL-B1`, `CONTROL-B2` pass and `VULNERABLE: file_read returned OUTSIDE_WORKSPACE_MARKER`. Full transcript: `evidence/package-native-bundled-run.log`.

## Supplier correspondence

- 2026-11-24 01:54 UTC — report emailed to `jack@yuanasi.com` with `open-multi-agent-cve-v6-submission.zip` attached (`cna/vendor-notice-20261124T015427Z.eml`).
- 2026-11-24 → 2026-11-28 — no reply, acknowledgement, fix or advisory recorded.
- 2026-11-28 11:35 — submitted to VulnCheck.

## CVE status

- 2026-11-28 11:35 — submitted; case `8f436f9b-0207-4de9-ab64-2a42e7b76985`; intake acknowledgement only ("logged for review"). No CVE ID reserved.
- 2026-12-02 — status/deadline email sent to `disclosure@vulncheck.com`: the case has no CVE reservation and no written status; reply requested by **2026-12-04T12:00:00Z** to confirm/decline/redirect. Assignment only — vendor notification and coordination were handled by the reporter. **Reply received 2026-12-02** — see next entry.
- 2026-12-02 — **VulnCheck replied 2026-12-02** (Josh Bressers, Vulnerability Analyst): substantial backlog; "We will issue IDs for your submissions when we get to them in our queue"; asked that no deadlines be set. No reservation, no ETA, no decline — the case is claimed, no reply will be sent; the MITRE CNA-LR submission proceeds at 2026-12-04T12:00Z with this reply quoted. No reply will be sent to VulnCheck; the MITRE CNA-LR submission proceeds at 2026-12-04T12:00Z with this reply quoted.

## Reporter

Teycir ([github.com/Teycir](https://github.com/Teycir))

## References

- Proof pack: https://github.com/Teycir/open-multi-agent-sandbox-escape
- Advisory draft: `cve-submission/advisory.md`
- Source-to-sink report: `cve-submission/report.md`
