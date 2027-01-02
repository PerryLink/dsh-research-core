# dsh-research-core

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**REP v1 — das gemeinsame Research Evidence Protocol, der inhaltsadressierte Speicher und der Offline-Prüfer für die DeepSeek-Harness-Forschungs-Plugin-Familie.**

![dsh-research-core plugin card in DeepSeek Harness Web UI](docs/assets/dsh-research-core-plugins-card-2026-12-13.png)

### Exportierte Datensätze prüfen

> `dsh-research-core` stellt den gemeinsamen Dienst `ctx.researchEvidence` bereit (keine eigenständigen Chat-Tools). Kombinieren Sie ihn mit verwandten Forschungs-Plugins oder prüfen Sie eine exportierte `.rep.json`-Datei offline mit `npx dsh-rep-verify path/to/record.rep.json`.

## Überblick

`dsh-research-core` bildet das gemeinsame Fundament der DeepSeek-Harness-Forschungs-Plugins. Es definiert **REP v1** (Research Evidence Protocol), stellt einen SHA-256-inhaltsadressierten Beweisspeicher bereit und liefert die eigenständige CLI `dsh-rep-verify`, damit jedes Forschungsergebnis unabhängig nachgerechnet und geprüft werden kann.

Indem alle Prüf-, Zitations-, Statistik- und Review-Plugins dasselbe Beweisschema und ein manipulationssicheres Siegel verwenden, werden Multi-Plugin-Workflows zu einem einzigen prüfbaren Audit-Trail.

## Schnellstart

Paket im DeepSeek-Harness-Profil installieren:

```bash
dsh plugin --profile <name> add dsh-research-core
```

Nach dem Laden erkennen verwandte Forschungs-Plugins automatisch den Dienst `ctx.researchEvidence` und schreiben Belege, Snapshots und Audit-Ereignisse in den gemeinsamen `.research-rep`-Speicher. Exportierte `.rep.json`-Dateien offline prüfen:

```bash
npx dsh-rep-verify path/to/record.rep.json
```

> **Hinweis zum Basisdienst**: `dsh-research-core` **registriert keine eigenen Chat-Tools** — kombinieren Sie es mit Schwester-Plugins (wie `dsh-cite-verify`, `dsh-statcheck`, `dsh-claim-verify` oder `dsh-grant-cn`), um Prüfungen im Chat auszuführen.

## Kernfunktionen

- **REP-v1-Schema & Typen**: Definiert JSON Schema und TypeScript-Typen für 9 Kernentitäten — `SourceRef`, `Snapshot`, `Anchor`, `Evidence`, `Claim`, `CheckResult`, `Artifact`, `AuditEvent` und `ReportManifest` — gebündelt als portabler `.rep.json`-`ResearchRecord`.
- **Inhaltsadressierter Snapshot-Speicher**: Speichert Quellantworten und Artefakte nach SHA-256-Digest unter `objects/<sha256>`, sodass jedes Zitat auf unveränderliche Bytes verweist.
- **Kanonisches Manifest-Siegel & Audit-Kette**: Berechnet ein kanonisches JSON-Siegel über das Manifest und verkettet Audit-Ereignisse per Hash, sodass Manipulationen sofort auffallen.
- **SARIF-2.1.0-Export**: Serialisiert Prüfergebnisse in Standard-SARIF-2.1.0-Berichte für CI-Pipelines und Code-Scanning-Viewer.
- **Eigenständiger Offline-Prüfer**: Enthält die CLI `dsh-rep-verify`, um Snapshot-Hashes, wörtliche Zitatanker und Manifest-Siegel ohne laufenden Host neu zu berechnen.

## Funktionsweise

![dsh-research-core REP v1 architecture flow](docs/assets/dsh-research-core-flow-v5-light.svg)

1. Forschungs-Plugins rufen `ctx.researchEvidence` auf, um Quellen zu registrieren, unveränderliche Byte-Snapshots zu speichern, wörtliche Textstellen zu verankern und deterministische Prüfungen zu protokollieren.
2. Jeder Schreibvorgang hängt strukturierte Einträge an `.research-rep` im Arbeitsbereich an und verkettet `AuditEvent`-Hashes fortlaufend.
3. Beim Versiegeln eines `ResearchRecord` (`.rep.json`) berechnet `dsh-research-core` den kanonischen Manifest-Digest und übergibt Ergebnisse optional an `ctx.researchReport`.
4. `dsh-rep-verify` liest `.rep.json` unabhängig ein, prüft alle Snapshot-Hashes und Zitatanker und meldet `verified` oder exakte Integritätsabweichungen.

## Befehle, Tools & UI

`dsh-research-core` bietet einen gemeinsamen Laufzeitdienst (`ctx.researchEvidence`) und eine Prüf-CLI statt eigenständiger LLM-Chat-Tools:

| Schnittstelle | Name | Zweck |
| --- | --- | --- |
| Dienst | `ctx.researchEvidence` | Gemeinsame REP-v1-API für Speicher, Snapshots, Anker, Aussagen, Prüfungen, Audit und Siegel |
| Brücke | `ctx.researchReport` | Optionale Anbindung versiegelter REP-Datensätze an die Berichterstellung |
| CLI | `dsh-rep-verify` | Offline-Prüfer zur Neuberechnung von Manifest-Siegeln, SHA-256-Hashes und Zitatankern |

## Konfiguration

Das Plugin funktioniert ohne Pflichtkonfiguration sofort. Optionale Speicherpfade, Siegeloptionen und Schemaparameter sind in [docs/configuration.md](docs/configuration.md) beschrieben.

## Sicherheitsgrenzen, Berechtigungen & bekannte Einschränkungen

- **Rein lokaler Speicher**: Schreibt ausschließlich in das konfigurierte `.research-rep`-Verzeichnis im aktiven Arbeitsbereich; keine ausgehenden Netzwerkanfragen und keine externen LLM-API-Aufrufe.
- **Deterministische Prüfung**: `not_found` oder fehlende Belege werden ausdrücklich als `skipped` oder `unchecked` erfasst und niemals als bestanden oder fehlgeschlagen erfunden.
- **Integrität vs. Wahrheit**: Das Manifest-Siegel beweist, dass gespeicherte Snapshots und Prüfergebnisse seit der Versiegelung unverändert sind; es bewertet nicht eigenständig die externe wissenschaftliche Gültigkeit über die protokollierten Prüfungen hinaus.

## Kompatibilität

DeepSeek Harness `>=0.3.0-rc.4 <0.4.0-0 || >=0.4.0-alpha.1 <0.5.0-0` (angepasst an den PTC-Standardmodus von `0.4.1-alpha.1`) · Node.js `^24.22.3 || >=26.13.1` · OS: Windows / macOS / Linux · Lizenz: Apache-2.0

## Erweiterungen & fortgeschrittene Nutzung

- **REP-kompatible Plugins entwickeln**: Importieren Sie REP-v1-TypeScript-Typen und Schemas aus `dsh-research-core` und injizieren Sie `researchEvidence` als optionalen Cordis-Dienst für sauberen Standalone-Betrieb.
- **CI/CD-Audit-Gates**: Führen Sie `dsh-rep-verify` in CI-Pipelines aus, um `.rep.json`-Artefakte zu verifizieren und SARIF-2.1.0-Diagnosen zu exportieren.

## FAQ

**Muss ich `dsh-research-core` manuell installieren, wenn ich `dsh-research-pack` nutze?**
Nein. `dsh-research-pack` bündelt `dsh-research-core` zusammen mit 11 weiteren Forschungs-Plugins.

**Läuft `dsh-rep-verify` auch ohne installiertes DeepSeek Harness?**
Ja. `dsh-rep-verify` ist eine eigenständige Node.js-CLI, die `.rep.json`-Dateien offline auf Hashes, Siegel und Anker prüft.

## Ökosystem & Interoperabilität

`dsh-research-core` bildet die Basisschicht der DeepSeek-Harness-Forschungssuite (`dsh-cite-verify`, `dsh-claim-verify`, `dsh-doc-anchor`, `dsh-statcheck`, `dsh-retraction-watch`, `dsh-repro-audit`, `dsh-sr-ledger`, `dsh-meta-analysis`, `dsh-manuscript-check`, `dsh-dataset-card`, `dsh-dmp` usw.). Den vollständigen Katalog finden Sie in [docs/family.md](docs/family.md).

## Entwicklung & Lizenz

```bash
pnpm install
pnpm test
pnpm build
```

Lizenziert unter der [Apache-2.0-Lizenz](LICENSE). Community-Plugin, nicht mit DeepSeek verbunden.
