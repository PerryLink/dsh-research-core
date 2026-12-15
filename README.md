<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/PerryLink/dsh-research-core/main/docs/assets/dsh-research-core-hero-en-dark.webp">
  <img src="https://raw.githubusercontent.com/PerryLink/dsh-research-core/main/docs/assets/dsh-research-core-hero-en-light.webp" width="100%" alt="dsh-research-core: the dsh-rep-verify report for the sealed REP v1 fixture — record rec-fixture-sealed, the manifest seal recomputed OK, 1 snapshot re-hashed 0 tampered, 1/1 quotes re-located verbatim, 0 issues and RESULT verified; below REP v1's nine entities and the sixteen ctx.researchEvidence methods, and a strip saying not_found is skipped, never a verdict">
</picture>

# @perrylink/dsh-research-core

Current version `0.1.16`.

**REP v1 — the shared Research Evidence Protocol for the DSH research plugin family.**

*One protocol, one store, one verifier. Every research plugin speaks the same evidence language, and anyone can recompute what it claims.*

[简体中文](README-zh.md) · [Español](README-es.md) · [Português](README-pt.md) · [हिन्दी](README-hi.md)

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE)
[![Node](https://img.shields.io/badge/node-%5E22.19.0%20%7C%7C%20%3E%3D24.9.0-brightgreen.svg)]()
[![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

</div>

---

## What this is

`dsh-research-core` is the **shared layer** under a family of 18 small, independently installable research plugins. It does three things and nothing else:

1. **Defines REP v1** — a JSON Schema + TypeScript types for `SourceRef`, `Snapshot`, `Anchor`, `Evidence`, `Claim`, `CheckResult`, `Artifact`, `AuditEvent` and `ReportManifest`, wrapped in one `ResearchRecord` interchange file (`.rep.json`).
2. **Provides deterministic primitives** — SHA-256 content addressing, canonical JSON, stable ids, invariant validation, byte-level record verification, manifest sealing, hash-chained audit events, SARIF 2.1.0 export.
3. **Mounts an optional local service** (`ctx.researchEvidence`) backed by a content-addressed store, plus a structural bridge to the existing `dsh-research-report` ledger (`ctx.researchReport`).

```
plugin output ──► REP record (.rep.json) ──► dsh-rep-verify ──► verified / failed
                        │
                        ├── schema/rep-v1.schema.json   (the contract)
                        ├── objects/<sha256>            (immutable bytes)
                        └── manifest seal               (sha256 of canonical JSON)
```

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/PerryLink/dsh-research-core/main/docs/assets/dsh-research-core-flow-v5-dark.svg">
  <img src="https://raw.githubusercontent.com/PerryLink/dsh-research-core/main/docs/assets/dsh-research-core-flow-v5-light.svg" width="100%" alt="dsh-research-core structure: bytes become a SHA-256 addressed snapshot, evidence binds sources, snapshots and anchors, a claim is evaluated into checks and a verdict, and a sealed manifest is then re-checked by the independent dsh-rep-verify CLI; the labels inside the diagram are the real entity, method and CLI names">
</picture>

*Structure: capture → bind → decide; a sealed manifest and the independent `dsh-rep-verify` report are the two outputs, and every hash in both is recomputable from bytes. The token labels inside the diagram are the real entity, method and CLI names, so the same picture serves all five languages.*

## What this is not

- **Not a retriever.** No Crossref, no PubMed, no PDF parsing — those are the plugins.
- **Not a checker.** It does not decide whether a claim is *semantically* supported; it guarantees the bytes, the locators and the verdict bookkeeping are reproducible.
- **Not a workbench.** No UI, no reader, no editor.
- **Not a wrapper around `dsh-research-report`.** That plugin keeps `ctx.researchReport` and its byte-frozen `assemble` contract; core adapts to it and never rewrites it.

## Compatibility

| | |
|---|---|
| DeepSeek Harness | `dsh-v0.3.0-rc.1` (verified 2026-12-12); `engines.dsh`: `>=0.2.1-0 <0.4.0-0 \|\| >=0.2.2-0 <0.4.0-0 \|\| >=0.2.3-0 <0.4.0-0`; DSH peer package ranges are in `package.json`. |
| Node | `^22.19.0 \|\| >=24.9.0` (tested on `24.22.1`), ESM only |
| Peers | `@deepseek-ai/cordis ^4.0.5-alpha.1 || ~4.2.0-alpha.3`, `@deepseek-ai/schemastery ^3.18.5-alpha.1 || ~3.20.0-alpha.3` |
| Runtime dependencies | **zero** |

## Install

```sh
# npm channel
dsh plugin --profile <name> add @perrylink/dsh-research-core

# git channel (pin a commit)
dsh plugin --profile <name> add github:PerryLink/dsh-research-core#<commit-sha>

# local checkout (development / smoke)
dsh plugin --profile <name> add file:/absolute/path/to/dsh-research-core
```

Verify the row mounts:

```sh
dsh --profile <name> --dump-config | grep dsh-research-core
```

Uninstall:

```sh
dsh plugin --profile <name> remove @perrylink/dsh-research-core
```

Mounting is optional for consumers: the package also works as a plain library (`import { validateRep } from '@perrylink/dsh-research-core'`), so a plugin can use REP without depending on the service being mounted.

## The protocol (REP v1)

| Entity | Purpose | Hard invariant |
|---|---|---|
| `SourceRef` | where evidence came from (`doi` / `pmid` / `pmcid` / `arxiv` / `isbn` / `url` / `file` / `dataset` / `other`) | the id pattern is enforced per kind |
| `Snapshot` | immutable, content-addressed bytes | `snapshotId = "sha256:<hex>"`; `path` MUST equal `objects/<hex>` |
| `Anchor` | a locator into one snapshot (`page` / `section` / `paragraph` / `char` / `table` / `figure` / `record`) | kind-specific fields and canonical `value` forms (`p.3`, `c.10-40`, `para.7`, `t.2`, `f.1`, `field:title`) |
| `Evidence` | source + snapshot(s) + anchor(s) + provenance (+ checks) | **at least one snapshot and one anchor; evidence without a snapshot is invalid** |
| `CheckResult` | one deterministic check outcome (`pass`/`fail`/`warn`/`skipped`) with a stable `code` | `code:"not_found"` MUST be `skipped` |
| `Claim` | an assertion, its evidence bindings, its checks, its verdict | **a verdict requires ≥1 check; `verified` requires ≥1 evidence, ≥1 passing verifying check and no failing check** |
| `Artifact` | code / env / data / seed / command / figure / table | `sha256:<hex>` content hash |
| `AuditEvent` | append-only, hash-chained event | `hash = sha256(canonicalJson(event minus hash))`; `prevHash` links the chain |
| `ReportManifest` | the sealed report summary | `integrity.manifestHash = sha256(canonicalJson(manifest minus integrity))` |

### Verdict semantics (important)

| Verdict | Means | Does **not** mean |
|---|---|---|
| `verified` | the checkable literals (quotes/numbers/metadata) were found and every bound snapshot re-hashes | the claim is *true* in a semantic sense |
| `unverified` | nothing was checked (typically: no evidence bound) | false |
| `insufficient` | the available evidence cannot decide it (e.g. a number could be computed, not quoted) | false, and **not** "clean" |
| `contradicted` | a bound snapshot failed its integrity check, or a numeric bridge disagrees | — |
| `disproven` | the source text explicitly does not contain the asserted quote | — |

`not_found` is a **check code**, not a verdict. It means *the source could not be located*. It is **not** evidence of fabrication and **not** evidence of cleanliness. It is always recorded as `skipped`, and an evidence item whose only outcome is `not_found` stays `unchecked` — never `ok`.

### Canonical hashing

All REP hashes are computed over canonical JSON: object keys sorted by UTF-16 code unit, ECMAScript number serialization, no insignificant whitespace, `undefined` properties omitted, non-finite numbers / bigints / cycles / lone surrogates rejected. This follows RFC 8785 (JCS) for well-formed values.

## Quick start (library)

```ts
// illustrative: `bytes`, `record`, `anchors` and `provenance` come from the surrounding plugin
import {
  buildManifest, sealManifest, validateRep, verifyManifestSeal,
  snapshotIdOf, canonicalJson, toSarif, renderRecordMarkdown,
} from '@perrylink/dsh-research-core'

const snapshot = {
  snapshotId: snapshotIdOf(bytes),
  mediaType: 'text/plain' as const,
  bytes: bytes.byteLength,
  path: `objects/${snapshotIdOf(bytes).slice('sha256:'.length)}`,
  capturedAt: '2026-01-15T10:00:00.000Z',
  sourceRef: { kind: 'file' as const, id: 'paper.txt', retrievedAt: '2026-01-15T10:00:00.000Z' },
}
// …build evidence/claims, then:
const result = validateRep(record)            // invariants, cross-refs, audit chain, seal
const sarif = toSarif(record, { version: '1.0.0' })
const markdown = renderRecordMarkdown(record)
```

## Quick start (service)

```ts
// inside a research plugin that optionally injects researchEvidence
const service = ctx.get('researchEvidence') as ResearchEvidenceService | undefined
if (service !== undefined) {
  const { snapshot } = await service.capture({
    bytes: pdfBytes, mediaType: 'application/pdf',
    sourceRef: { kind: 'file', id: 'paper.pdf', retrievedAt: new Date().toISOString() },
  })
  await service.addEvidence({ sourceRef, snapshotIds: [snapshot.snapshotId], anchors, provenance })
  await service.addClaim({ text, type: 'result', evidenceRefs: [evidenceId], locator })
  const claim = await service.verifyClaim(claimId)       // records the verdict
  const sealed = await service.seal({ title, topic, generator })
  await service.verifyRecord(sealed.record)              // independent re-check
}
```

## CLI — independent verification

```sh
dsh-rep-verify <record.rep.json> [--objects <dir>] [--json] [--sarif]
```

```text
record     rec-fixture-sealed
file       /…/valid-sealed.rep.json
file sha256 c544b355… (sha256)
manifest   ab935dd9… (sha256)
seal       recomputed OK
snapshots  1 ok · 0 missing · 0 tampered
quotes     1/1 re-located verbatim
issues     0 error(s) · 0 warning(s)
RESULT     verified
```

Exit codes: `0` verified · `1` verification failed · `2` usage/IO error.
Without `--objects` the record's invariants and seal are still checked, but snapshot hashes are reported as `not_checked` — the CLI never pretends it verified bytes it did not read.

## Tools & surfaces

This package registers **no model-facing tools** by design (the 18 plugins own the tools). Its surfaces are:

| Surface | Name | Notes |
|---|---|---|
| Service | `ctx.researchEvidence` | 16 methods: `capture`, `addEvidence`, `setEvidenceChecks`, `addClaim`, `setVerdict`, `verifyClaim`, `getSnapshot`, `getEvidence`, `getClaim`, `listSnapshots`, `listEvidence`, `listClaims`, `summarize`, `buildRecord`, `seal`, `verifyRecord`, plus `attachReport` / `importReportEvidence` / `mirrorToReport` |
| CLI | `dsh-rep-verify` | exit-code driven, `--json` / `--sarif` |
| Schema | `./schema/rep-v1.schema.json` | JSON Schema 2020-12, `$id` published |
| Events | `RESEARCH_EVENTS` | `research/evidence.captured`, `research/claim.verified`, `research/audit.finding`, `research/report.sealed` (names + payload types; emitting is the producing plugin's job) |

## Configuration

| Key | Default | Meaning |
|---|---|---|
| `enabled` | `true` | `false` mounts nothing at all |
| `root` | `.research-rep` | store root, resolved against the harness working directory |
| `maxSnapshotBytes` | `20971520` (20 MiB) | per-snapshot byte cap |
| `maxEvidence` | `10000` | evidence registrations before sealing/pruning |
| `maxClaims` | `10000` | claim registrations |

Invalid values fail loud at mount.

## Store layout

```
.research-rep/
├── objects/<sha256>          immutable snapshot bytes (atomic write, never overwritten)
├── snapshots.jsonl           snapshot registrations (first registration wins per address)
├── evidence.jsonl            evidence registrations
├── evidence-checks.jsonl     evidence checks (latest line wins)
├── claims.jsonl              claim registrations (immutable)
├── verdicts.jsonl            verdicts + their checks (latest line wins)
├── audits.jsonl              append-only hash-chained audit events
└── records/<id>.rep.json     sealed REP records
```

Every journal is append-only. A corrupt journal line fails loud with file and line number instead of being skipped. Reads re-hash snapshot objects, so tampering is detected, not trusted.

## Permissions & data

- **Local first.** No network calls anywhere in this package. Nothing is uploaded.
- **No telemetry.** No hidden reporting, no analytics.
- **No credentials.** Nothing here reads or stores tokens; audit payloads are documented as must-not-contain-secrets and the store is workspace-local.
- **No PII handling by itself.** Capture is explicit: a plugin decides what bytes become a snapshot. Do not snapshot personal data unless your plugin's policy allows it.
- **No code execution.** No PDF/HTML/script is ever executed; the CLI only reads JSON.

## Security boundaries

- Snapshot `path` must be `objects/<hex>` — path traversal cannot be expressed in a valid record.
- Record ids are validated against a strict id pattern before any file name is built.
- Objects are written with `O_EXCL`-style temp + rename and are **never overwritten**: if the stored bytes no longer hash to their address, the store refuses (`SNAPSHOT_TAMPERED`) instead of "repairing" it.
- A sealed record is never overwritten (`RECORD_EXISTS`).
- Hashing a mismatched snapshot is a hard verification failure; there is no `--force`.

## Known limitations

- **Record-level quote verification needs textual snapshots.** A PDF snapshot is stored and re-hashed, but its text is not extracted here; quote re-location for PDFs requires `dsh-doc-anchor` to also capture the extracted text as a `text/plain` snapshot.
- **Record-level quote checks cover evidence anchors.** `verifyRecord`/`dsh-rep-verify` re-locate quotes on `Evidence.anchors`; a claim-level `locator.quote` is evaluated by `evaluateClaim`/`verifyClaim` because a `disproven` claim intentionally carries a quote that must be *absent*.
- **`verifyClaim` is conservative.** A missing number yields `insufficient` (it might be computed), not `disproven`; only an absent verbatim quote is `disproven`. Semantic support is `dsh-claim-check`'s job (W2).
- **No session-log event emission yet.** Event names/payloads are exported; emitting them requires a session seam and is left to the producing plugin.
- **Single-writer assumption.** The store serializes writes with an in-process lock; two processes writing the same root concurrently are not coordinated.
- **Schema shape vs invariants.** `validateRep` checks cross-references and invariants (and a defensive structural pre-pass); the JSON Schema is the authority on shape. The zero-dependency store enforces cross-references and invariants, not every JSON-Schema constraint (for example length bounds), so untrusted producers should validate against `schema/rep-v1.schema.json` at their boundary. CI checks both against the 20 golden fixtures.

## Evaluation

![dsh-research-core: a real dsh-rep-verify run — seal recomputed OK, 1 snapshot re-hashed, 1/1 quotes re-located, RESULT verified; then a record edited after sealing reports seal MISMATCH and RESULT FAILED](https://raw.githubusercontent.com/PerryLink/dsh-research-core/main/docs/assets/dsh-research-core-demo.gif)

*Illustrative mockup — frames rendered from the real command output; not a screenshot.*

*Animated: the real `dsh-rep-verify` output on 2026-11-21 — first `test/fixtures/valid-sealed.rep.json` verified against an `objects/` directory built from its own snapshot (the seal is recomputed, the bytes re-hashed, the quoted anchor re-located); then `test/fixtures/invalid-manifest-seal.rep.json`, the same record with its title edited after sealing, which the verifier refuses. Exit codes: 0 verified, 1 failed, 2 usage/IO.*

**Real DSH Web UI screenshot** (2026-12-13, DSH 0.3.0-rc.1): the Plugins → Installed detail page after installing this package into an isolated `DSH_HOME` with `dsh plugin --profile web add` and serving it with `dsh web` — the name Research Core (REP v1), the v0.1.15 badge, the package id @perrylink/dsh-research-core, the description, the enable toggle and the Components status `1 total · 1 running`.

![dsh-research-core real DSH Web UI screenshot: the Plugins → Installed plugin detail page showing the name Research Core (REP v1), the v0.1.15 badge and the component status 1 total · 1 running](https://raw.githubusercontent.com/PerryLink/dsh-research-core/main/docs/assets/dsh-research-core-plugins-card-2026-12-13.png)

*This image is a real DSH Web UI screenshot, not a render; the older images above remain illustrative mockups.*

There are **no precision/recall numbers for this package** and it does not claim any: it is protocol infrastructure, not a detector. What is measured:

- **115 unit/integration tests** across 11 files (`pnpm test`), covering: canonical JSON determinism, SHA-256 vectors, claim evaluation (5 verdict paths), invariant validation, audit-chain tampering, manifest sealing, store durability, tamper detection, Cordis mount/dispose, the research-report bridge, and the CLI exit codes.
- **20 golden fixtures** (`test/fixtures/*.rep.json`), 3 valid + 17 single-cause invalid, regenerated deterministically by the real functions and gated for drift (`UPDATE_FIXTURES=1 pnpm test`).
- **JSON Schema agreement**: the published schema accepts every valid fixture and rejects the structural invalid ones; semantic fixtures are marked `either` and covered by `validateRep`.

Behavioral detectors (`dsh-cite-verify`, `dsh-claim-check`, `dsh-statcheck`) carry their own precision/recall numbers against `dsh-research-bench`.

## Development

```sh
pnpm install
pnpm run typecheck     # sources + tests (TypeScript strict, exactOptionalPropertyTypes)
pnpm test              # vitest
pnpm run build         # tsc → lib/
pnpm run verify:package
UPDATE_FIXTURES=1 pnpm test   # regenerate golden fixtures after an intentional change
```

## License

Apache-2.0. No third-party runtime code; dev dependencies are MIT/Apache-2.0 tooling.

## Family & thanks

<details>
<summary>Expand all plugins</summary>

| Plugin | Status |
|---|---|
| **[dsh-aqua-input-check](https://github.com/PerryLink/dsh-aqua-input-check)** |  |
| **[dsh-archive-check](https://github.com/PerryLink/dsh-archive-check)** |  |
| **[dsh-auto-review](https://github.com/PerryLink/dsh-auto-review)** |  |
| **[dsh-autotier](https://github.com/PerryLink/dsh-autotier)** | 🧊 FROZEN — see the repo README |
| **[dsh-background-agents](https://github.com/PerryLink/dsh-background-agents)** | 🚫 RETIRED — see the repo README |
| **[dsh-bid-ca-precheck](https://github.com/PerryLink/dsh-bid-ca-precheck)** |  |
| **[dsh-bid-qual-check](https://github.com/PerryLink/dsh-bid-qual-check)** |  |
| **[dsh-budget](https://github.com/PerryLink/dsh-budget)** | 🧊 FROZEN — see the repo README |
| **[dsh-cert-mcp](https://github.com/PerryLink/dsh-cert-mcp)** | 🧊 FROZEN — see the repo README |
| **[dsh-check-pack](https://github.com/PerryLink/dsh-check-pack)** |  |
| **[dsh-checkpoint-rewind](https://github.com/PerryLink/dsh-checkpoint-rewind)** |  |
| **[dsh-claude-move](https://github.com/PerryLink/dsh-claude-move)** | 🧊 FROZEN — see the repo README |
| **[dsh-click](https://github.com/PerryLink/dsh-click)** |  |
| **[dsh-clinic](https://github.com/PerryLink/dsh-clinic)** |  |
| **[dsh-codemod](https://github.com/PerryLink/dsh-codemod)** |  |
| **[dsh-community-bench](https://github.com/PerryLink/dsh-community-bench)** | 🧊 FROZEN — see the repo README |
| **[dsh-composer-history](https://github.com/PerryLink/dsh-composer-history)** |  |
| **[dsh-contract-stance](https://github.com/PerryLink/dsh-contract-stance)** |  |
| **[dsh-customs-doc-check](https://github.com/PerryLink/dsh-customs-doc-check)** |  |
| **[dsh-data-quality](https://github.com/PerryLink/dsh-data-quality)** | 🧊 FROZEN — see the repo README |
| **[dsh-defend](https://github.com/PerryLink/dsh-defend)** | 🧊 FROZEN — see the repo README |
| **[dsh-demurrage-ledger](https://github.com/PerryLink/dsh-demurrage-ledger)** |  |
| **[dsh-dida](https://github.com/PerryLink/dsh-dida)** |  |
| **[dsh-doublecheck](https://github.com/PerryLink/dsh-doublecheck)** |  |
| **[dsh-draw](https://github.com/PerryLink/dsh-draw)** | 🧊 FROZEN — see the repo README |
| **[dsh-drill-script-check](https://github.com/PerryLink/dsh-drill-script-check)** |  |
| **[dsh-eia-guide-check](https://github.com/PerryLink/dsh-eia-guide-check)** |  |
| **[dsh-emergency-plan](https://github.com/PerryLink/dsh-emergency-plan)** |  |
| **[dsh-essay-rubric-check](https://github.com/PerryLink/dsh-essay-rubric-check)** |  |
| **[dsh-evidence-check](https://github.com/PerryLink/dsh-evidence-check)** |  |
| **[dsh-export-ctl-check](https://github.com/PerryLink/dsh-export-ctl-check)** |  |
| **[dsh-fast](https://github.com/PerryLink/dsh-fast)** |  |
| **[dsh-fmea-table-check](https://github.com/PerryLink/dsh-fmea-table-check)** |  |
| **[dsh-forecast-penalty](https://github.com/PerryLink/dsh-forecast-penalty)** |  |
| **[dsh-fund-research](https://github.com/PerryLink/dsh-fund-research)** |  |
| **[dsh-github-bot](https://github.com/PerryLink/dsh-github-bot)** |  |
| **[dsh-gongwen-flow-check](https://github.com/PerryLink/dsh-gongwen-flow-check)** |  |
| **[dsh-gongwen-word-check](https://github.com/PerryLink/dsh-gongwen-word-check)** |  |
| **[dsh-guard-plan-qc](https://github.com/PerryLink/dsh-guard-plan-qc)** |  |
| **[dsh-hazchem-check](https://github.com/PerryLink/dsh-hazchem-check)** |  |
| **[dsh-hazplan-check](https://github.com/PerryLink/dsh-hazplan-check)** |  |
| **[dsh-hidden-risk-map](https://github.com/PerryLink/dsh-hidden-risk-map)** |  |
| **[dsh-hs-classify](https://github.com/PerryLink/dsh-hs-classify)** |  |
| **[dsh-icd-rule-check](https://github.com/PerryLink/dsh-icd-rule-check)** |  |
| **[dsh-industry-research](https://github.com/PerryLink/dsh-industry-research)** |  |
| **[dsh-lawcite-adapter](https://github.com/PerryLink/dsh-lawcite-adapter)** |  |
| **[dsh-laya](https://github.com/PerryLink/dsh-laya)** |  |
| **[dsh-lc-doc-check](https://github.com/PerryLink/dsh-lc-doc-check)** |  |
| **[dsh-learning-gap-check](https://github.com/PerryLink/dsh-learning-gap-check)** |  |
| **[dsh-library](https://github.com/PerryLink/dsh-library)** |  |
| **[dsh-local-ai](https://github.com/PerryLink/dsh-local-ai)** |  |
| **[dsh-lsp-actions](https://github.com/PerryLink/dsh-lsp-actions)** |  |
| **[dsh-mask](https://github.com/PerryLink/dsh-mask)** |  |
| **[dsh-mcp-panel](https://github.com/PerryLink/dsh-mcp-panel)** |  |
| **[dsh-medrec-qc](https://github.com/PerryLink/dsh-medrec-qc)** |  |
| **[dsh-memento](https://github.com/PerryLink/dsh-memento)** | 🧊 FROZEN — see the repo README |
| **[dsh-nsfc-form-check](https://github.com/PerryLink/dsh-nsfc-form-check)** |  |
| **[dsh-nurse-record-check](https://github.com/PerryLink/dsh-nurse-record-check)** |  |
| **[dsh-observe](https://github.com/PerryLink/dsh-observe)** |  |
| **[dsh-origin-rvc-check](https://github.com/PerryLink/dsh-origin-rvc-check)** |  |
| **[dsh-ota-review-check](https://github.com/PerryLink/dsh-ota-review-check)** |  |
| **[dsh-output-styles](https://github.com/PerryLink/dsh-output-styles)** |  |
| **[dsh-paper-doc-adapter](https://github.com/PerryLink/dsh-paper-doc-adapter)** |  |
| **[dsh-param-repair](https://github.com/PerryLink/dsh-param-repair)** |  |
| **[dsh-permission-rules](https://github.com/PerryLink/dsh-permission-rules)** |  |
| **[dsh-permit-report-check](https://github.com/PerryLink/dsh-permit-report-check)** |  |
| **[dsh-phocinae](https://github.com/PerryLink/dsh-phocinae)** |  |
| **[dsh-phone-inbox](https://github.com/PerryLink/dsh-phone-inbox)** |  |
| **[dsh-pipeline-check](https://github.com/PerryLink/dsh-pipeline-check)** |  |
| **[dsh-pleading-draft](https://github.com/PerryLink/dsh-pleading-draft)** |  |
| **[dsh-policy-brief-draft](https://github.com/PerryLink/dsh-policy-brief-draft)** |  |
| **[dsh-power-loss-split](https://github.com/PerryLink/dsh-power-loss-split)** |  |
| **[dsh-power-ticket-check](https://github.com/PerryLink/dsh-power-ticket-check)** |  |
| **[dsh-ppap-check](https://github.com/PerryLink/dsh-ppap-check)** |  |
| **[dsh-primer](https://github.com/PerryLink/dsh-primer)** |  |
| **[dsh-protest-deadline](https://github.com/PerryLink/dsh-protest-deadline)** |  |
| **[dsh-railway-window](https://github.com/PerryLink/dsh-railway-window)** |  |
| **[dsh-reach](https://github.com/PerryLink/dsh-reach)** | 🧊 FROZEN — see the repo README |
| **[dsh-repair-order-qc](https://github.com/PerryLink/dsh-repair-order-qc)** |  |
| **[dsh-research-report](https://github.com/PerryLink/dsh-research-report)** |  |
| **[dsh-review-reply-check](https://github.com/PerryLink/dsh-review-reply-check)** |  |
| **[dsh-rulefile-check](https://github.com/PerryLink/dsh-rulefile-check)** |  |
| **[dsh-safety-brief-check](https://github.com/PerryLink/dsh-safety-brief-check)** |  |
| **[dsh-scaffold](https://github.com/PerryLink/dsh-scaffold)** |  |
| **[dsh-score](https://github.com/PerryLink/dsh-score)** | 🧊 FROZEN — see the repo README |
| **[dsh-security-pack](https://github.com/PerryLink/dsh-security-pack)** |  |
| **[dsh-session-pin](https://github.com/PerryLink/dsh-session-pin)** | 🚫 RETIRED — see the repo README |
| **[dsh-session-sync](https://github.com/PerryLink/dsh-session-sync)** |  |
| **[dsh-site-log-check](https://github.com/PerryLink/dsh-site-log-check)** |  |
| **[dsh-soe-decision-check](https://github.com/PerryLink/dsh-soe-decision-check)** |  |
| **[dsh-soilwater-check](https://github.com/PerryLink/dsh-soilwater-check)** |  |
| **[dsh-sop-sync-check](https://github.com/PerryLink/dsh-sop-sync-check)** |  |
| **[dsh-spc-gbt-adapter](https://github.com/PerryLink/dsh-spc-gbt-adapter)** |  |
| **[dsh-talk](https://github.com/PerryLink/dsh-talk)** |  |
| **[dsh-team-rooms](https://github.com/PerryLink/dsh-team-rooms)** | 🚫 RETIRED — see the repo README |
| **[dsh-tender-extract](https://github.com/PerryLink/dsh-tender-extract)** |  |
| **[dsh-tender-matrix](https://github.com/PerryLink/dsh-tender-matrix)** |  |
| **[dsh-test-drive](https://github.com/PerryLink/dsh-test-drive)** |  |
| **[dsh-warranty-calc](https://github.com/PerryLink/dsh-warranty-calc)** |  |

</details>
