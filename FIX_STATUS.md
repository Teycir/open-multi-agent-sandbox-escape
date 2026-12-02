# Fix status — verified 2026-12-02T17:58:34Z

**Verdict: NOT FIXED**

- Upstream `main`: `3f8d40d242f5ca76ba7fa57266e0c5d953f41ea2` (2026-12-02).
- `packages/core/src/tool/built-in/path-safety.ts` still resolves the sandbox root with `realpath(root)` and uses that as the boundary; a symlinked `.agent-workspace` → `/` still widens the sandbox to the whole filesystem.
- npm `@open-multi-agent/core` 1.26.0 `dist/tool/built-in/path-safety.js` is byte-identical to 1.25.0 (sha256 `e83f0c7b55c6ecbe0a78bd00a97a32348d187ebf34c7377607f8b6132a28ff03`).
- Upstream `d4084ef803c4cfb9b241e5545b2ff236ceb2603e` (2026-10-16) fixes dangling symlinks (GHSA-h42w-g3ch-rjjm / CVE-2026-108600); it does not change root-boundary handling, so this root-symlink finding remains unfixed.

Evidence: `$HOME/BugBounty/fix-status/20261202/175756/evidence/{oma-path-safety-main.ts,ps125.js,ps126.js}`.
