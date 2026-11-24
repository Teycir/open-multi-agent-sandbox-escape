# Package-native validation (executed)

**Status: PASSED** — the PoC was executed against the published npm tarball, not source-equivalent code.

**Correction note (2026-11-24, supersedes the single-control run below):** the PoC now carries two additional controls that mirror the vulnerable input (real `.agent-workspace` directory, same relative suffix). The authoritative combined log for both versions is `evidence/package-native-bundled-run.log`; the older block is kept for history.

| Item | Value |
|---|---|
| Verified at (UTC) | 2026-11-24T00:55:32Z |
| Node | v24.18.0 |
| npm | 11.16.0 |
| Host | Linux 6.14.0-37-generic x86_64 |
| Package | `@open-multi-agent/core@1.25.0` (pinned) |
| Tarball | `package-tarball/open-multi-agent-core-1.25.0.tgz` |
| SHA-256 | `c0a722045bb4e52d5830706d174d128526da32bd0d56914a32d02a3ad982a515` |
| npm integrity | `sha512-5l2AOQnvt7Ebgmxkr355YZU40LkQO6o/RKAr9w0jNWoozyiyBiz1N97GYeXDIZ6xCzLUtFPH9M/4b/Fy1anW+g==` |
| Install result | 1 package installed, 0 vulnerabilities |

## Procedure

```bash
bash scripts/fetch-package-tarball.sh
mkdir oma-npmtest && cd oma-npmtest && npm init -y
npm install /path/to/open-multi-agent-core-1.25.0.tgz
cp ../cve-submission/pocs/repro.mjs .
node repro.mjs
```

## Verbatim output

```
CONTROL: normal workspace rejected the outside path  # superseded by CONTROL-A/B1/B2
VULNERABLE: file_read returned OUTSIDE_WORKSPACE_MARKER
workspace lexical path: /tmp/oma-root-symlink-poc-erQSB6/project/.agent-workspace
workspace real path:   /
requested path:        /tmp/oma-root-symlink-poc-erQSB6/project/.agent-workspace/tmp/oma-root-symlink-poc-erQSB6/outside/marker.txt
marker path:            /tmp/oma-root-symlink-poc-erQSB6/outside/marker.txt
tool output:            1	OUTSIDE_WORKSPACE_MARKER
```

## Interpretation

- Negative control passed: an ordinary `.agent-workspace` directory rejected the same outside path.
- Vulnerable case passed: with `.agent-workspace` as a symlink to `/`, the shipped `fileReadTool` returned the out-of-workspace marker file.
- Exit code 0. The PoC is non-destructive: it creates and removes only its own temp files.

## Lower-bound run

The same PoC was also executed against published `@open-multi-agent/core@1.21.3`. It returned the outside marker and rejected the normal-workspace control. See `package-native-repro-1.21.3.log` for the version, Node/npm/OS details, npm registry integrity, `npm ls`, stdout and exit code. Correction (superseding the sentence previously here): the `1.21.3` tarball **is now included** at `package-tarball/open-multi-agent-core-1.21.3.tgz` (SHA-256 `f19e41362014a3d8dad140dee8007f5cb9e2c9b2f5ac9fac8778033478fd153a`, SRI matches the registry value in that log), and both versions were re-run from the bundled files — see `package-native-bundled-run.log`.
