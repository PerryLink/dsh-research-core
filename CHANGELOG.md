# Changelog

## [Unreleased]

## [0.1.25] - 2027-01-02

- Docs: standardize the 11-language READMEs, market docs, and documentation gate.
- Release: patch version bump.

## [0.1.24] - 2026-12-28

- Compatibility: fix DSH `0.4.0-rc.1` typecheck/CI gates and republish.

## [0.1.23] - 2026-12-27

- Compatibility: support DeepSeek Harness `0.4.0-rc.1` and Node `>=24.9.0 <25 || >=26.13.1`.

## [0.1.22] - 2026-12-24

- Compatibility: align with DeepSeek Harness 0.4.0-alpha.1 (`dsh-v0.4.0-alpha.1`); refresh devDependencies/toolchain pins, append-only peer/engines clauses, and the five-language README verification stamps.

## [0.1.21] - 2026-12-23

- Maintenance release: sync the latest repository state, metadata and documentation.

## [0.1.20] - 2026-12-21

- Package renamed from `@perrylink/dsh-research-core` to bare `dsh-research-core`; the old scoped name is deprecated. Repository name is unchanged.

## [0.1.19] - 2026-12-21

- Maintenance release: sync the latest repository state, metadata and documentation.

## [0.1.18] - 2026-12-20

- Add v2 modules, tests and main-entry wiring.

## [0.1.17] - 2026-12-18

- Compatibility: verify against DeepSeek Harness 0.3.0-rc.4 and refresh the README verification stamps; devDependencies/toolchain pins are aligned to 0.3.0-rc.4 (engines.dsh/peers only append >=0.3.0-0 <0.4.0-0 where the previous range did not already admit it).

## [0.1.16] - 2026-12-15

### Fixed

- Security, correctness, documentation, and DSH 0.3.x compatibility fixes from the 2026-12-14 audit; peer dependencies aligned to the 0.3 line.
- Docs: all five READMEs now carry the "current version" line under the title (`0.1.16`, matching `package.json`). No code/API change.

## [0.1.15] - 2026-12-13

### Changed

- Images: add a **real DSH Web UI screenshot** of the installed plugin — the Plugins → Installed detail page captured from an isolated `DSH_HOME` (`dsh plugin --profile web add`, then `dsh web`), showing the name Research Core (REP v1), the v0.1.15 badge and the `1 total · 1 running` component status. All five READMEs link `docs/assets/dsh-research-core-plugins-card-2026-12-13.png`; the existing dsh-rep-verify image keeps its illustrative-mockup label. `capture.json` and `screenshots.json` record the real capture (command, selectors, assertions, SHA-256). No code/API change.

## [0.1.14] - 2026-12-13

### Fixed

- README quickstart: the `dsh-rep-verify` sample output now matches the current CLI (adds `file` / `file sha256` lines and the current manifest seal hash), the library snippet is marked illustrative, and the Simplified-Chinese development block regains the `UPDATE_FIXTURES=1 pnpm test` line.
## [0.1.13] - 2026-12-13

### Fixed

- Docs: removed a duplicated compatibility section and a reference to a non-existent `docs/compatibility.md` (five-language parity).

## [0.1.12] - 2026-12-13

### Changed

- Docs structure: added the canonical PerryLink family table where missing, made relative image URLs absolute (raw.githubusercontent.com), and added a compatibility section where absent. No code/API change.

## [0.1.11] - 2026-12-13

### Changed

- Image assets are now labelled as **Illustrative mockup** (frames rendered from real command output, not screenshots): README captions/alt text were corrected, and `capture.json`/`screenshots.json` record the illustrative flag. No code/API change.

## [0.1.10] - 2026-12-13

### Changed

- README language filenames switched from `README.<lang>.md` to `README-<lang>.md` so the npm package page selects `README.md` (npm takes the alphabetically last `README*` file). Five-language switch links, `package.json#files`, and packaging checks were updated accordingly. No code/API change.

## [0.1.9] - 2026-12-12

- Compatibility: verify against DeepSeek Harness 0.3.0-rc.1 and refresh the five-language README verification stamps; declared ranges are aligned to 0.3.0-rc.1 (engines.dsh/peers only gain >=0.3.0-0 <0.4.0-0 where the previous range did not already admit it).

## [0.1.8] - 2026-12-12

- Compatibility: verify against DeepSeek Harness 0.3.0-alpha.1 and refresh the five-language README verification stamps; declared ranges are aligned to 0.3.0-alpha.1 (engines.dsh/peers only gain >=0.3.0-0 <0.4.0-0 where the previous range did not already admit it).

## [0.1.7] - 2026-12-05

- Compatibility: declare DeepSeek Harness 0.2.3-alpha.4 support (>=0.2.3-0 <0.3.0-0 in engines.dsh and every @deepseek-ai/dsh-* peer range) and refresh README verification stamps.

## [0.1.5] - 2026-11-22

### Changed

- Marketplace display metadata: icon, localized title/description, author.

## [0.1.4] - 2026-11-22


## [0.1.3] - 2026-11-22


## [0.1.2] - 2026-11-22

- Compatibility: declare DeepSeek Harness 0.2.3-alpha.1 support (>=0.2.3-0 <0.3.0-0 in engines.dsh and every @deepseek-ai/dsh-* peer range) and refresh README verification stamps.

All notable changes to this project are documented here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and this project
adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.1.1] - 2026-11-08

### Changed

- Release-engineering refresh: CHANGELOG accuracy, package metadata and authors; no runtime changes.

## [0.1.0] - 2026-11-08

### Fixed

- `validateRep` no longer throws on malformed manifests, non-canonicalizable
  audit payloads or malformed verdict checks; it reports stable issue codes.
- Manifest summary comparison is key-order independent (canonical JSON).
- `verifyRecord` accepts `unknown` and returns a failed verification report for
  non-object records; `dsh-rep-verify` exits `1` with `record.not_object`
  instead of crashing, and handles `null` records.
- Regression tests for the malformed-input and CLI paths; the suite is now 115
  tests across 11 files (107 at the 0.1.0 tag).

First release: REP v1 is frozen. Any field change from here on requires
`schemaVersion: 2` plus a migration; additive, optional fields are the only
non-breaking evolution.

### Added

- **REP v1 JSON Schema** (`schema/rep-v1.schema.json`, 2020-12) for
  `SourceRef`, `Snapshot`, `Anchor`, `Evidence`, `Claim`, `CheckResult`,
  `Artifact`, `AuditEvent`, `ReportManifest` and the `ResearchRecord`
  interchange container.
- **TypeScript types** mirroring the schema 1:1.
- **Deterministic primitives**: `sha256Hex`, `snapshotIdOf`, `objectPathOf`,
  `hashRefHex`, `stableId`, `canonicalJson` (JCS-compatible), `sha256Json`.
- **Claim evaluation** (`evaluateClaim`) with five documented verdict paths and
  a conservative mapping (absent number → `insufficient`, absent quote →
  `disproven`, broken snapshot → `contradicted`).
- **Invariant validation** (`validateRep`) covering cross-references, content
  addressing, verdict legality, `not_found` bookkeeping, the audit chain and the
  manifest seal.
- **Record verification** (`verifyRecord`, `verifyRecordFile`) that re-hashes
  every snapshot and re-locates every quoted anchor; a mismatch is a hard
  failure, never repaired.
- **Manifest sealing** (`buildManifest`, `sealManifest`, `verifyManifestSeal`)
  with derived evidence status where `not_found` can never be `ok`.
- **Hash-chained audit events** (`createAuditEvent`, `verifyAuditChain`).
- **SARIF 2.1.0 export** (`toSarif`, `validationToSarif`).
- **Content-addressed local store** (`EvidenceStore`): immutable objects,
  append-only JSONL journals, latest-wins checks/verdicts, sealed records,
  tamper detection, refuse-to-overwrite guarantees.
- **Cordis service** `ctx.researchEvidence` + `LocalResearchEvidenceService`,
  with an optional structural bridge to `ctx.researchReport`
  (`attachReport`, `importReportEvidence`, `mirrorToReport`).
- **CLI** `dsh-rep-verify` with human, `--json` and `--sarif` output and
  `0/1/2` exit codes.
- **20 golden fixtures** (3 valid, 17 single-cause invalid) generated by the
  real functions and gated against drift.
- **115 tests** across 11 files; `typecheck`, `test`, `build` green.

### Notes

- The package registers no model-facing tools; it is the protocol/service layer
  for the 18 research plugins.
- Runtime dependencies: zero.
- `not_found` is documented as neither evidence of fabrication nor evidence of
  cleanliness, enforced at the schema, validator and store layers.
