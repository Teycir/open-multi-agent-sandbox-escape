# Priority record — OMA sandbox-root symlink escape

Citation-ready statement of authorship and first disclosure. Cite this file with the
public repository URL; the CVE assigning body should reference it so credit follows
the research even if the same issue is reported again.

| Field | Value |
|---|---|
| Finding | Filesystem sandbox treats a symlink at the configured root as the containment boundary; `file_read` reaches files outside the workspace |
| Finding ID | sandbox-root symlink escape (no short ID; this repository is the identifier) |
| Affected | `@open-multi-agent/core` 1.21.3–1.25.0 (runtime-confirmed at 1.21.3 and 1.25.0) |
| Reporter | Teycir (<https://github.com/Teycir>) |
| Public report | https://github.com/Teycir/open-multi-agent-sandbox-escape |
| Vendor notified | 2026-11-24T01:54:27Z — Shenzhen YuanASI Technology Co., Ltd. (`jack@yuanasi.com`) |
| This repository public | 2026-11-28 |
| CVE | none assigned |
| CNA | VulnCheck case `8f436f9b-0207-4de9-ab64-2a42e7b76985`; submission acknowledged ("logged for review"), no CVE ID reserved |
| CNA status request | 2026-12-02 email to `disclosure@vulncheck.com`, reply deadline 2026-12-04T12:00:00Z |
| Advisory source | `cve-submission/advisory.md` — sha256 `e09a0d3331090fbca5711fc28bdb957d16e1b92dc5e724ab1fbd11755fce3c13` |

## Basis for priority

- The vendor notice predates every public artifact and is archived as raw `.eml` with its
  Message-ID in `disclosure/contact-log.md` or `cna/`.
- The advisory and reproduction package were public before any CVE record for this finding
  existed; no CVE ID has been reserved or published.
- The commit history of this repository carries the disclosure timeline, and the advisory
  hash above pins the text a CNA can reference.

## Independent timestamps

- Wayback Machine snapshot 2026-12-02T20:25:20Z: <https://web.archive.org/web/20261202202520/https://github.com/Teycir/open-multi-agent-sandbox-escape>
- Software Heritage full visit 2026-12-02T21:00:11Z: `swh:1:snp:98e358ad88a4ef10c6ac7fa44bfa7eb565f60c56` — <https://archive.softwareheritage.org/swh:1:snp:98e358ad88a4ef10c6ac7fa44bfa7eb565f60c56>
- Archived Wayback capture committed under `priority-anchors/` (sha256 pinned in `priority-anchors/VERIFY.md`); its SHA-1 Base32 equals the CDX digest `UIQVPB2554FERAYTI7FSIL5NJUNFGBLX`.

## Not claimed

- No CVE ID, no GHSA, and no vendor acknowledgement of the finding itself.
- Severity ratings are the reporter's own and are not vendor-confirmed.
