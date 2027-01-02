# dsh-research-core

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**REP v1 — the shared Research Evidence Protocol, content-addressed store, and verifier for the DeepSeek Harness research plugin family.**

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![Node](https://img.shields.io/badge/node-%5E24.22.3%20%7C%7C%20%3E%3D26.13.1-339933?style=flat-square&labelColor=2B3245)](package.json) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

![dsh-research-core plugin card in DeepSeek Harness Web UI](docs/assets/dsh-research-core-plugins-card-2026-12-13.png)

<!-- automd:npm-downloads -->
> npm 累计下载量：**331**（2026-12-21 至 2026-12-21，[官方 API 核验](https://api.npmjs.org/downloads/point/2026-12-21:2026-12-21/dsh-research-core)；npm 官方口径，含 CI/镜像/爬虫）
<!-- /automd:npm-downloads -->


### Verify Exported Records

> `dsh-research-core` provides the shared `ctx.researchEvidence` service (zero standalone chat tools). Pair it with sibling research plugins or verify an exported `.rep.json` offline with `npx dsh-rep-verify path/to/record.rep.json`.

## Overview

`dsh-research-core` is the shared foundation under the DeepSeek Harness research plugin family. It defines **REP v1** (Research Evidence Protocol), provides a SHA-256 content-addressed evidence store, and ships a standalone `dsh-rep-verify` CLI so any research output can be independently recomputed and audited.

By giving every verification, citation, statistical, and systematic-review plugin the same evidence schema and tamper-evident seal, it turns multi-plugin research workflows into a single verifiable audit trail.

## Quick Start

Install the package into your DeepSeek Harness profile:

```bash
dsh plugin --profile <name> add dsh-research-core
```

Once mounted, sibling research plugins automatically detect the `ctx.researchEvidence` service and write evidence, snapshots, and audit events into the shared `.research-rep` store. To verify any exported `.rep.json` record offline:

```bash
npx dsh-rep-verify path/to/record.rep.json
```

> **Foundation service note**: `dsh-research-core` **registers zero standalone chat tools** on its own — pair it with sibling research plugins (such as `dsh-cite-verify`, `dsh-statcheck`, `dsh-claim-verify`, or `dsh-grant-cn`) to run checks in chat.

## Core Capabilities

- **REP v1 Schema & Types**: Defines JSON Schema and TypeScript types for 9 core entities — `SourceRef`, `Snapshot`, `Anchor`, `Evidence`, `Claim`, `CheckResult`, `Artifact`, `AuditEvent`, and `ReportManifest` — bundled into a portable `.rep.json` `ResearchRecord`.
- **Content-Addressed Snapshot Store**: Stores source responses and artifacts by SHA-256 digest under `objects/<sha256>` so every quote or metadata check points to immutable bytes.
- **Canonical Manifest Seal & Audit Chain**: Computes a canonical JSON seal over the record manifest and maintains hash-chained audit events so tampering is immediately detectable.
- **SARIF 2.1.0 Export**: Serializes verification findings into standard SARIF 2.1.0 reports for CI pipelines and code-scanning viewers.
- **Standalone Offline Verifier**: Includes the `dsh-rep-verify` CLI to re-hash snapshots, re-locate verbatim quotes, and recompute manifest seals without running the host.

## How It Works

![dsh-research-core REP v1 architecture flow](docs/assets/dsh-research-core-flow-v5-light.svg)

1. Research plugins call `ctx.researchEvidence` methods to register sources, store immutable byte snapshots, anchor verbatim spans, and record deterministic checks.
2. Each write appends structured entries to the workspace `.research-rep` store and links `AuditEvent` hashes sequentially.
3. When a workflow seals a `ResearchRecord` (`.rep.json`), `dsh-research-core` computes a canonical manifest digest and optionally bridges findings to `ctx.researchReport`.
4. `dsh-rep-verify` independently reads the `.rep.json` file, verifies every snapshot hash and quote anchor, and reports `verified` or lists exact integrity mismatches.

## Commands, Tools & UI

`dsh-research-core` provides a shared runtime service (`ctx.researchEvidence`) and a CLI verifier rather than standalone LLM chat tools:

| Surface | Name | Purpose |
| --- | --- | --- |
| Service | `ctx.researchEvidence` | Shared REP v1 store, snapshot, anchor, claim, check, audit, and seal API for sibling plugins |
| Bridge | `ctx.researchReport` | Optional integration bridging sealed REP records into research report generation |
| CLI | `dsh-rep-verify` | Offline verifier that recomputes manifest seals, snapshot SHA-256 hashes, and verbatim quote anchors |

## Configuration

The plugin works out of the box with zero required configuration. Optional store paths, sealing behavior, and schema options are documented in [docs/configuration.md](docs/configuration.md).

## Security Boundaries, Permissions & Known Limitations

- **Local-only storage**: Writes exclusively inside the configured `.research-rep` directory in the active workspace; makes no outbound network requests and invokes no external LLM APIs.
- **Deterministic verification**: `not_found` or missing evidence is explicitly recorded as `skipped` or `unchecked`, never fabricated as a passing or failing verdict.
- **Integrity vs. truth**: The manifest seal proves that stored snapshots and check results have not been altered since sealing; it does not independently judge external scientific validity beyond the recorded checks.

## Compatibility

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adapted for `0.4.1-alpha.1` PTC default mode) · Node.js `^24.22.3 || >=26.13.1` · OS: Windows / macOS / Linux · License: Apache-2.0
<!-- /automd:compat -->

## Extensions & Advanced Usage

- **Building REP-compatible plugins**: Import REP v1 TypeScript types and schemas from `dsh-research-core` and inject `researchEvidence` as an optional Cordis service so your plugin degrades cleanly when installed standalone.
- **CI/CD audit gates**: Run `dsh-rep-verify` in continuous integration to verify `.rep.json` artifacts and export SARIF 2.1.0 diagnostics.

## FAQ

**Do I need to install `dsh-research-core` manually if I use `dsh-research-pack`?**
No. `dsh-research-pack` bundles `dsh-research-core` together with 11 sibling research plugins.

**Can `dsh-rep-verify` run without DeepSeek Harness installed?**
Yes. `dsh-rep-verify` is a standalone Node.js CLI that reads `.rep.json` records and verifies hashes, seals, and anchors offline.

## Ecosystem & Interoperability

`dsh-research-core` is the foundational layer for the DeepSeek Harness research plugin suite (`dsh-cite-verify`, `dsh-claim-verify`, `dsh-doc-anchor`, `dsh-statcheck`, `dsh-retraction-watch`, `dsh-repro-audit`, `dsh-sr-ledger`, `dsh-meta-analysis`, `dsh-manuscript-check`, `dsh-dataset-card`, `dsh-dmp`, and more). See the complete plugin catalog in [docs/family.md](docs/family.md).

## Development & License

```bash
pnpm install
pnpm test
pnpm build
```

Licensed under the [Apache-2.0 License](LICENSE). Community plugin, not affiliated with DeepSeek.

<!-- automd:footer -->
<!-- /automd:footer -->

### 从 DSH Desktop 市场安装

所有 PerryLink 插件均可在 DSH Desktop 内置市场中浏览：**市场 → 来源 → 添加来源 → 粘贴** `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json` **→ 选中**。安装仍需通过市场的 npm 身份校验与你的确认。
