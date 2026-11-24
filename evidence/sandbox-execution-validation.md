# Sandboxed execution record

Execution environment: isolated tool container, Linux, Node.js v22.16.0.
Test data: a temporary directory created by the test. No host credentials or
user files were accessed. The test marker was deleted in `finally`.

## Result A — path-resolution reproduction

Command:

```bash
node source-repro.mjs
```

Output:

```text
root: /tmp/oma-symlink-sandbox-validation-Py7jjZ/project/.agent-workspace
realRoot: /
requested: /tmp/oma-symlink-sandbox-validation-Py7jjZ/project/.agent-workspace/tmp/oma-symlink-sandbox-validation-Py7jjZ/outside-marker.txt
resolved candidate: /tmp/oma-symlink-sandbox-validation-Py7jjZ/outside-marker.txt
accepted: true
read: OUTSIDE_WORKSPACE_MARKER
negative control accepted: false
PASS: root symlink escape reproduced; ordinary-root control rejected
```

## Result B — file_read execution-body reproduction

Command:

```bash
node source-file-read-repro.mjs
```

Output:

```text
root symlink target: /
requested path: /tmp/oma-file-read-root-link-lCSg3O/project/.agent-workspace/tmp/oma-file-read-root-link-lCSg3O/outside-marker.txt
tool isError: false
tool data: 1	OUTSIDE_WORKSPACE_MARKER
negative control isError: true
PASS: file_read source-equivalent execution disclosed outside marker only when root is symlinked
```

This harness copies the relevant executable logic from the v1.25.0
`path-safety.ts` and `file-read.ts` sources into a standalone Node test. It
exercises the actual path-resolution sequence and file-read result formatting,
but it is not an import of the published npm package.

## Result C — published package installation attempt

Command:

```bash
npm install --no-audit --no-fund --ignore-scripts @open-multi-agent/core@1.25.0
```

The attempt did not complete within 120 seconds; a second bounded attempt
terminated after 20 seconds with exit code 124. No package was installed and
no package-native PoC result is claimed. The container's npm registry access
is unavailable or unresponsive in this run.

## Conclusion

The vulnerability is reproduced in a sandboxed environment against the
source-derived validator and file-read execution logic, including a negative
control. The exact published-package integration remains unvalidated because
the package could not be downloaded. Treat this as source-level execution
evidence, not as proof that the published tarball was executed.
