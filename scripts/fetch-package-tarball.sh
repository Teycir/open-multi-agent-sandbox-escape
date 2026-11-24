#!/usr/bin/env bash
set -euo pipefail

PACKAGE='@open-multi-agent/core@1.25.0'
OUT_DIR='./package-tarball'
EXPECTED='open-multi-agent-core-1.25.0.tgz'

if ! command -v npm >/dev/null 2>&1; then
  echo 'ERROR: npm is required. Install Node.js (which includes npm) first.' >&2
  exit 1
fi

mkdir -p "$OUT_DIR"
echo "Fetching exact package archive: $PACKAGE"
npm pack "$PACKAGE" --json --pack-destination "$OUT_DIR" > "$OUT_DIR/npm-pack-metadata.json"

if [[ ! -f "$OUT_DIR/$EXPECTED" ]]; then
  echo "ERROR: expected tarball not found: $OUT_DIR/$EXPECTED" >&2
  echo 'Inspect npm-pack-metadata.json for the actual filename.' >&2
  exit 1
fi

if command -v sha256sum >/dev/null 2>&1; then
  sha256sum "$OUT_DIR/$EXPECTED" > "$OUT_DIR/SHA256SUMS.txt"
elif command -v shasum >/dev/null 2>&1; then
  shasum -a 256 "$OUT_DIR/$EXPECTED" > "$OUT_DIR/SHA256SUMS.txt"
else
  echo 'ERROR: need sha256sum or shasum to record the archive checksum.' >&2
  exit 1
fi

echo
echo 'Package archive downloaded successfully.'
echo "Tarball: $OUT_DIR/$EXPECTED"
echo "Metadata: $OUT_DIR/npm-pack-metadata.json"
echo "Checksum: $OUT_DIR/SHA256SUMS.txt"
echo
echo 'Upload the .tgz file to the ChatGPT conversation for isolated package-native validation.'
