# Research Core (REP v1)

> **One protocol, one content-addressed store, one offline verifier — giving every DSH research plugin a single verifiable evidence language.**

![dsh-research-core plugin card](assets/dsh-research-core-plugins-card-2026-12-13.png)

## Why It Matters

Multi-plugin research workflows often produce fragmented outputs across citation, statistical, and systematic-review tools. `dsh-research-core` defines the **REP v1 (Research Evidence Protocol)** JSON Schema and nine TypeScript entity types, backed by a zero-dependency SHA-256 content-addressed store and canonical JSON manifest sealing so any `.rep.json` record can be independently recomputed and audited.

## Key Capabilities

- **Nine Core REP v1 Entities**: Standardizes `SourceRef`, `Snapshot`, `Anchor`, `Evidence`, `Claim`, `CheckResult`, `Artifact`, `AuditEvent`, and `ReportManifest`.
- **SHA-256 Content-Addressed Store**: Persists source responses and artifacts under `objects/<sha256>` so every quote anchor points to immutable bytes.
- **Canonical Seal & Hash-Chained Audit Log**: Seals manifests canonically and links `AuditEvent` hashes sequentially to expose any tampering.
- **SARIF 2.1.0 Export & Offline CLI**: Ships standalone `dsh-rep-verify` to re-hash snapshots, verify verbatim anchors, and emit SARIF 2.1.0 reports without running the host.

## Architecture

![REP v1 architecture flow](assets/dsh-research-core-flow-v5-light.svg)

## Quick Start

```bash
dsh plugin --profile <name> add dsh-research-core
npx dsh-rep-verify path/to/record.rep.json
```

> `dsh-research-core` exposes the shared `ctx.researchEvidence` service (zero standalone chat tools). Pair it with sibling research plugins such as `dsh-cite-verify`, `dsh-statcheck`, `dsh-claim-verify`, or `dsh-research-report`, or install the bundled `dsh-research-pack`.

## Security & Permissions

- Local workspace `.research-rep` writes only; zero outbound network calls, zero external LLM calls, and zero telemetry.
- Missing evidence is explicitly recorded as `skipped` or `unchecked`, never fabricated as passing.
- Declared capabilities: `tools:register`, `fs:read`, `fs:write` · License: `Apache-2.0`.
