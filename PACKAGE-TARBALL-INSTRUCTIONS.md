# Obtain the exact published npm tarball for package-native validation

The source-level reproductions in this pack have passed in an isolated sandbox. The remaining check is to execute `cve-submission/pocs/repro.mjs` against the **actual published npm package**, rather than copied/source-equivalent code.

## What to do

1. Download and extract this submission ZIP.
2. Open a terminal in the extracted `open-multi-agent-cve` directory.
3. Make sure Node.js and npm are installed, and that the machine can reach the npm registry.
4. Run the helper script:

   ```bash
   bash scripts/fetch-package-tarball.sh
   ```

5. The script will create `package-tarball/` containing:
   - `open-multi-agent-core-1.25.0.tgz` — the exact npm package archive.
   - `npm-pack-metadata.json` — npm's package metadata output.
   - `SHA256SUMS.txt` — SHA-256 checksum of the tarball.
6. Upload **`package-tarball/open-multi-agent-core-1.25.0.tgz`** to this ChatGPT conversation. You may also upload the metadata and checksum files, but the `.tgz` is the essential item.

## Equivalent manual commands

If you prefer not to run the helper script:

```bash
mkdir -p package-tarball
npm pack @open-multi-agent/core@1.25.0 \
  --json \
  --pack-destination ./package-tarball \
  > ./package-tarball/npm-pack-metadata.json
sha256sum ./package-tarball/open-multi-agent-core-1.25.0.tgz \
  > ./package-tarball/SHA256SUMS.txt
```

On macOS, use `shasum -a 256` instead of `sha256sum` if the latter is unavailable.

## Safety and scope

- The requested package is pinned to `@open-multi-agent/core@1.25.0`; do not use `latest` or another version.
- `npm pack` downloads the package archive; it does not install or execute the package.
- Do not unpack or run the PoC on a machine containing sensitive data. Upload the tarball here so the package-native test can be run in an isolated sandbox.
- The PoC itself creates a temporary directory, creates a harmless marker file, and tests whether `file_read` can read that marker from outside a normal workspace. It does not target credentials or modify unrelated host files.
- The tarball's SHA-256 will be recorded before testing so the tested artifact is identifiable and reproducible.

## What happens after upload

The package-native validation procedure will:

1. Verify the archive's package name and version are `@open-multi-agent/core` and `1.25.0`.
2. Record its SHA-256.
3. Inspect the package's exports and bundled implementation to confirm the PoC is calling the shipped `fileReadTool`.
4. Install/use the exact archive in an isolated sandbox and execute `cve-submission/pocs/repro.mjs`.
5. Record the vulnerable-case output and ordinary-workspace negative control.

A successful source-equivalent test is not treated as a successful package-native test. No CVE is claimed as assigned; triage and any duplicate determination remain with the maintainer/CNA.
