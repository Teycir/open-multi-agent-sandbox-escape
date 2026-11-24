# Reproducing the package-native result

Both published tarballs are bundled in `package-tarball/`, so nothing has to be fetched:

| File | SHA-256 |
|---|---|
| `open-multi-agent-core-1.25.0.tgz` | `c0a722045bb4e52d5830706d174d128526da32bd0d56914a32d02a3ad982a515` |
| `open-multi-agent-core-1.21.3.tgz` | `f19e41362014a3d8dad140dee8007f5cb9e2c9b2f5ac9fac8778033478fd153a` |

Registry integrity values, npm pack metadata and the compiled-code hashes are in `evidence/` and `package-tarball/`. See `SHA256SUMS.txt` for every file.

## Procedure (per version)

Prerequisites: Node.js, npm, network access for the package's own dependencies. The package itself comes from the bundled file, not the registry.

```bash
sha256sum -c SHA256SUMS.txt                 # optional, verifies the bundle
mkdir -p /tmp/oma-verify && cd /tmp/oma-verify
npm init -y
npm install /absolute/path/to/package-tarball/open-multi-agent-core-1.25.0.tgz --no-audit --no-fund
cp /absolute/path/to/cve-submission/pocs/repro.mjs .
node repro.mjs
```

Repeat with `open-multi-agent-core-1.21.3.tgz`.

## Expected output

```
CONTROL-A: ordinary workspace rejected an absolute outside path
CONTROL-B1: same relative suffix inside an ordinary workspace returned INSIDE_WORKSPACE_MARKER
CONTROL-B2: same relative suffix in an ordinary workspace did NOT return the outside marker
VULNERABLE: file_read returned OUTSIDE_WORKSPACE_MARKER
workspace lexical path: …/project/.agent-workspace
workspace real path:   /
requested path:        …/project/.agent-workspace/tmp/…/outside/marker.txt
marker path:            …/outside/marker.txt
tool output:            OUTSIDE_WORKSPACE_MARKER
```

Exit code 0. Controls B1 and B2 use an ordinary `.agent-workspace` directory with the same relative suffix as the vulnerable case, so the only difference between the two cases is the root symlink.

## Scope

- The PoC is non-destructive: it creates a temporary directory and a marker file, reads that marker, and removes the directory. It does not touch credentials or unrelated host files.
- `npm pack` metadata for both versions was captured with `npm view <pkg>@<version> --json`; the recorded tarball SRI matches a re-hash of the bundled file.
- No CVE is claimed as assigned. Triage and duplicate determination remain with the maintainer/CNA.
