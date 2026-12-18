<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/PerryLink/dsh-research-core/main/docs/assets/dsh-research-core-hero-en-dark.webp">
  <img src="https://raw.githubusercontent.com/PerryLink/dsh-research-core/main/docs/assets/dsh-research-core-hero-en-light.webp" width="100%" alt="dsh-research-core: el informe de dsh-rep-verify para el fixture sellado de REP v1 — registro rec-fixture-sealed, el sello del manifest recompuesto OK, 1 snapshot rehasheado 0 alterado, 1/1 citas reubicadas literalmente, 0 incidencias y RESULT verified; debajo las nueve entidades de REP v1 y los dieciséis métodos de ctx.researchEvidence, y una franja que dice que not_found es skipped, nunca un veredicto">
</picture>

# @perrylink/dsh-research-core

Versión actual `0.1.17`.

**REP v1 — el protocolo compartido de evidencia de investigación (Research Evidence Protocol) para la familia de plugins de investigación de DSH.**

*Un protocolo, un almacén, un verificador. Cada plugin de investigación habla el mismo lenguaje de evidencia y cualquiera puede recalcular lo que afirma.*

[English](README.md) · [简体中文](README-zh.md) · [Español](README-es.md) · [Português](README-pt.md) · [हिन्दी](README-hi.md)

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE)
[![Node](https://img.shields.io/badge/node-%5E22.19.0%20%7C%7C%20%3E%3D24.9.0-brightgreen.svg)]()
[![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

</div>

---

## Qué es esto

`dsh-research-core` es la **capa compartida** bajo una familia de 18 plugins de investigación pequeños e instalables de forma independiente. Hace tres cosas y nada más:

1. **Define REP v1** — un JSON Schema + tipos de TypeScript para `SourceRef`, `Snapshot`, `Anchor`, `Evidence`, `Claim`, `CheckResult`, `Artifact`, `AuditEvent` y `ReportManifest`, envueltos en un único archivo de intercambio `ResearchRecord` (`.rep.json`).
2. **Aporta primitivas deterministas** — direccionamiento por contenido SHA-256, JSON canónico, ids estables, validación de invariantes, verificación de registros byte a byte, sellado de manifests, eventos de auditoría encadenados por hash y exportación SARIF 2.1.0.
3. **Monta un servicio local opcional** (`ctx.researchEvidence`) respaldado por un almacén direccionado por contenido, más un puente estructural con el libro mayor existente de `dsh-research-report` (`ctx.researchReport`).

```
plugin output ──► REP record (.rep.json) ──► dsh-rep-verify ──► verified / failed
                        │
                        ├── schema/rep-v1.schema.json   (the contract)
                        ├── objects/<sha256>            (immutable bytes)
                        └── manifest seal               (sha256 of canonical JSON)
```

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/PerryLink/dsh-research-core/main/docs/assets/dsh-research-core-flow-v5-dark.svg">
  <img src="https://raw.githubusercontent.com/PerryLink/dsh-research-core/main/docs/assets/dsh-research-core-flow-v5-light.svg" width="100%" alt="dsh-research-core estructura: los bytes se convierten en un snapshot direccionado por SHA-256, la evidencia enlaza fuentes, snapshots y anclas, una afirmación se evalúa en comprobaciones y un veredicto, y un manifest sellado se vuelve a comprobar con la CLI independiente dsh-rep-verify; las etiquetas del diagrama son los nombres reales de entidades, métodos y de la CLI">
</picture>

*Estructura: capturar → enlazar → decidir; un manifest sellado y el informe independiente de `dsh-rep-verify` son las dos salidas, y cada hash de ambas se puede recalcular a partir de los bytes. Las etiquetas de token dentro del diagrama son los nombres reales de entidades, métodos y CLI, así que la misma imagen sirve para los cinco idiomas.*

## Qué no es esto

- **No es un recuperador.** Sin Crossref, sin PubMed, sin análisis de PDF — eso son los plugins.
- **No es un comprobador.** No decide si una afirmación está respaldada *semánticamente*; garantiza que los bytes, los localizadores y la contabilidad de veredictos sean reproducibles.
- **No es un banco de trabajo.** Sin UI, sin lector, sin editor.
- **No es un envoltorio de `dsh-research-report`.** Ese plugin conserva `ctx.researchReport` y su contrato `assemble` congelado byte a byte; core se adapta a él y nunca lo reescribe.

## Compatibilidad

| | |
|---|---|
| DeepSeek Harness | `dsh-v0.3.0-rc.4` (verificado 2026-12-18); `engines.dsh`: `>=0.2.1-0 <0.4.0-0 \|\| >=0.2.2-0 <0.4.0-0 \|\| >=0.2.3-0 <0.4.0-0`; los rangos de peers DSH están en `package.json`. |
| Node | `^22.19.0 \|\| >=24.9.0` (probado en `24.22.1`), solo ESM |
| Peers | `@deepseek-ai/cordis ^4.0.5-alpha.1 || ~4.2.0-alpha.3`, `@deepseek-ai/schemastery ^3.18.5-alpha.1 || ~3.20.0-alpha.3` |
| Dependencias en tiempo de ejecución | **cero** |

## Instalación

```sh
# npm channel
dsh plugin --profile <name> add @perrylink/dsh-research-core

# git channel (pin a commit)
dsh plugin --profile <name> add github:PerryLink/dsh-research-core#<commit-sha>

# local checkout (development / smoke)
dsh plugin --profile <name> add file:/ruta/absoluta/a/dsh-research-core
```

Comprueba que la fila se monta:

```sh
dsh --profile <name> --dump-config | grep dsh-research-core
```

Desinstalar:

```sh
dsh plugin --profile <name> remove @perrylink/dsh-research-core
```

Montar el servicio es opcional para los consumidores: el paquete también funciona como biblioteca normal (`import { validateRep } from '@perrylink/dsh-research-core'`), así que un plugin puede usar REP sin depender de que el servicio esté montado.

## El protocolo (REP v1)

| Entidad | Propósito | Invariante dura |
|---|---|---|
| `SourceRef` | de dónde vino la evidencia (`doi` / `pmid` / `pmcid` / `arxiv` / `isbn` / `url` / `file` / `dataset` / `other`) | el patrón del id se aplica por tipo |
| `Snapshot` | bytes inmutables direccionados por contenido | `snapshotId = "sha256:<hex>"`; `path` DEBE ser igual a `objects/<hex>` |
| `Anchor` | un localizador dentro de un snapshot (`page` / `section` / `paragraph` / `char` / `table` / `figure` / `record`) | campos propios de cada tipo y formas canónicas de `value` (`p.3`, `c.10-40`, `para.7`, `t.2`, `f.1`, `field:title`) |
| `Evidence` | fuente + snapshot(s) + ancla(s) + procedencia (+ comprobaciones) | **al menos un snapshot y un ancla; la evidencia sin snapshot es inválida** |
| `CheckResult` | el resultado de una comprobación determinista (`pass`/`fail`/`warn`/`skipped`) con un `code` estable | `code:"not_found"` DEBE ser `skipped` |
| `Claim` | una afirmación, sus vínculos de evidencia, sus comprobaciones y su veredicto | **un veredicto exige ≥1 comprobación; `verified` exige ≥1 evidencia, ≥1 comprobación verificadora en `pass` y ninguna comprobación en `fail`** |
| `Artifact` | código / entorno / datos / seed / comando / figura / tabla | hash de contenido `sha256:<hex>` |
| `AuditEvent` | evento de solo adición encadenado por hash | `hash = sha256(canonicalJson(event minus hash))`; `prevHash` enlaza la cadena |
| `ReportManifest` | el resumen sellado del informe | `integrity.manifestHash = sha256(canonicalJson(manifest minus integrity))` |

### Semántica de los veredictos (importante)

| Veredicto | Significa | **No** significa |
|---|---|---|
| `verified` | los literales comprobables (citas/números/metadatos) se encontraron y cada snapshot vinculado se rehashea | que la afirmación sea *verdadera* en sentido semántico |
| `unverified` | no se comprobó nada (normalmente: ninguna evidencia vinculada) | falso |
| `insufficient` | la evidencia disponible no permite decidirlo (p. ej. un número podría ser calculado, no citado) | falso, y **tampoco** «limpio» |
| `contradicted` | un snapshot vinculado falló su comprobación de integridad, o un puente numérico no coincide | — |
| `disproven` | el texto de la fuente no contiene explícitamente la cita afirmada | — |

`not_found` es un **código de comprobación**, no un veredicto. Significa *que la fuente no se pudo localizar*. **No** es evidencia de fabricación ni evidencia de limpieza. Siempre se registra como `skipped`, y un elemento de evidencia cuyo único resultado es `not_found` se queda en `unchecked` — nunca en `ok`.

### Hashing canónico

Todos los hashes de REP se calculan sobre JSON canónico: claves de objeto ordenadas por unidad de código UTF-16, serialización de números de ECMAScript, sin espacios en blanco insignificantes, propiedades `undefined` omitidas, y rechazo de números no finitos / bigints / ciclos / subrogados sueltos. Para valores bien formados esto sigue la RFC 8785 (JCS).

## Inicio rápido (biblioteca)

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

## Inicio rápido (servicio)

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

## CLI — verificación independiente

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

Códigos de salida: `0` verificado · `1` verificación fallida · `2` error de uso/IO.
Sin `--objects` se siguen comprobando los invariantes y el sello del registro, pero los hashes de los snapshots se informan como `not_checked` — la CLI nunca finge haber verificado bytes que no leyó.

## Herramientas y superficies

Este paquete **no registra ninguna herramienta visible para el modelo** por diseño (las herramientas son de los 18 plugins). Sus superficies son:

| Superficie | Nombre | Notas |
|---|---|---|
| Servicio | `ctx.researchEvidence` | 16 métodos: `capture`, `addEvidence`, `setEvidenceChecks`, `addClaim`, `setVerdict`, `verifyClaim`, `getSnapshot`, `getEvidence`, `getClaim`, `listSnapshots`, `listEvidence`, `listClaims`, `summarize`, `buildRecord`, `seal`, `verifyRecord`, más `attachReport` / `importReportEvidence` / `mirrorToReport` |
| CLI | `dsh-rep-verify` | guiada por código de salida, `--json` / `--sarif` |
| Schema | `./schema/rep-v1.schema.json` | JSON Schema 2020-12, `$id` publicado |
| Eventos | `RESEARCH_EVENTS` | `research/evidence.captured`, `research/claim.verified`, `research/audit.finding`, `research/report.sealed` (nombres + tipos del payload; emitirlos es tarea del plugin que los produce) |

## Configuración

| Clave | Por defecto | Significado |
|---|---|---|
| `enabled` | `true` | `false` no monta absolutamente nada |
| `root` | `.research-rep` | raíz del almacén, resuelta contra el directorio de trabajo del harness |
| `maxSnapshotBytes` | `20971520` (20 MiB) | tope de bytes por snapshot |
| `maxEvidence` | `10000` | registros de evidencia antes de sellar/podar |
| `maxClaims` | `10000` | registros de afirmaciones |

Los valores inválidos fallan de forma ruidosa al montar.

## Estructura del almacén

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

Cada diario es de solo adición. Una línea corrupta falla de forma ruidosa con archivo y número de línea en lugar de omitirse. Las lecturas rehashean los objetos de snapshot, así que una alteración se detecta, no se confía en ella.

## Permisos y datos

- **Local primero.** No hay ninguna llamada de red en todo el paquete. No se sube nada.
- **Sin telemetría.** Sin reportes ocultos, sin analítica.
- **Sin credenciales.** Nada aquí lee ni almacena tokens; la documentación de los payloads de auditoría dice que no deben contener secretos y el almacén es local al workspace.
- **Sin tratamiento de datos personales por sí mismo.** La captura es explícita: un plugin decide qué bytes se convierten en snapshot. No hagas snapshot de datos personales salvo que la política de tu plugin lo permita.
- **Sin ejecución de código.** Nunca se ejecuta un PDF/HTML/script; la CLI solo lee JSON.

## Límites de seguridad

- El `path` del snapshot debe ser `objects/<hex>` — el path traversal no se puede expresar en un registro válido.
- Los ids de registro se validan contra un patrón estricto antes de construir cualquier nombre de archivo.
- Los objetos se escriben con el patrón temp + rename tipo `O_EXCL` y **nunca se sobrescriben**: si los bytes almacenados ya no hashean a su dirección, el almacén rechaza (`SNAPSHOT_TAMPERED`) en lugar de «repararlo».
- Un registro sellado nunca se sobrescribe (`RECORD_EXISTS`).
- Hashear un snapshot que no coincide es un fallo de verificación duro; no existe `--force`.

## Limitaciones conocidas

- **La verificación de citas a nivel de registro necesita snapshots textuales.** Un snapshot PDF se guarda y se rehashea, pero aquí no se extrae su texto; reubicar citas en PDFs exige que `dsh-doc-anchor` capture también el texto extraído como snapshot `text/plain`.
- **Las comprobaciones de citas a nivel de registro cubren las anclas de evidencia.** `verifyRecord`/`dsh-rep-verify` reubican las citas en `Evidence.anchors`; el `locator.quote` de una afirmación lo evalúan `evaluateClaim`/`verifyClaim`, porque una afirmación `disproven` lleva intencionadamente una cita que debe estar *ausente*.
- **`verifyClaim` es conservador.** Un número ausente da `insufficient` (podría ser calculado), no `disproven`; solo una cita literal ausente es `disproven`. El respaldo semántico es tarea de `dsh-claim-check` (W2).
- **Todavía no se emiten eventos al registro de sesión.** Los nombres y payloads de los eventos están exportados; emitirlos requiere un enganche de sesión y queda en manos del plugin que los produce.
- **Suposición de un solo escritor.** El almacén serializa las escrituras con un lock en proceso; dos procesos que escriban la misma raíz a la vez no se coordinan.
- **Forma del schema frente a invariantes.** `validateRep` comprueba referencias cruzadas e invariantes (y una pasada estructural defensiva previa); el JSON Schema es la autoridad sobre la forma. El almacén sin dependencias aplica referencias cruzadas e invariantes, no todas las restricciones del JSON Schema (por ejemplo las cotas de longitud), así que los productores no confiables deben validar contra `schema/rep-v1.schema.json` en su frontera. CI comprueba ambas cosas contra los 20 fixtures dorados.

## Evaluación

![dsh-research-core: una mockup ilustrativo (salida real renderizada) de dsh-rep-verify — sello recompuesto OK, 1 snapshot rehasheado, 1/1 citas reubicadas, RESULT verified; después un registro editado tras el sellado informa seal MISMATCH y RESULT FAILED](https://raw.githubusercontent.com/PerryLink/dsh-research-core/main/docs/assets/dsh-research-core-demo.gif)

*Animado: la salida real de `dsh-rep-verify` el 2026-11-21 — primero `test/fixtures/valid-sealed.rep.json` verificado contra un directorio `objects/` construido a partir de su propio snapshot (el sello se recompone, los bytes se rehashean y el ancla citada se reubica); después `test/fixtures/invalid-manifest-seal.rep.json`, el mismo registro con su título editado tras el sellado, que el verificador rechaza. Códigos de salida: 0 verificado, 1 fallido, 2 uso/IO.*

**Captura real de la interfaz web de DSH** (2026-12-13, DSH 0.3.0-rc.1): la página de detalle del plugin en Plugins → Installed tras instalar este paquete en un `DSH_HOME` aislado con `dsh plugin --profile web add` y servirlo con `dsh web` — el nombre Research Core (REP v1), la insignia v0.1.15, el id de paquete @perrylink/dsh-research-core, la descripción, el interruptor de activación y el estado de los componentes `1 total · 1 running`.

![dsh-research-core captura real de la interfaz web de DSH: la página de detalle del plugin en Plugins → Installed con el nombre Research Core (REP v1), la insignia v0.1.15 y el estado de los componentes 1 total · 1 running](https://raw.githubusercontent.com/PerryLink/dsh-research-core/main/docs/assets/dsh-research-core-plugins-card-2026-12-13.png)

*Esta imagen es una captura real de la interfaz web de DSH, no un render; las imágenes anteriores siguen siendo mockups ilustrativos.*

Este paquete **no tiene ni reclama cifras de precision/recall**: es infraestructura de protocolo, no un detector. Lo que se mide:

- **115 tests unitarios/de integración** en 11 archivos (`pnpm test`), que cubren: determinismo del JSON canónico, vectores SHA-256, evaluación de afirmaciones (5 rutas de veredicto), validación de invariantes, manipulación de la cadena de auditoría, sellado de manifests, durabilidad del almacén, detección de alteraciones, montaje/desmontaje en Cordis, el puente con research-report y los códigos de salida de la CLI.
- **20 fixtures dorados** (`test/fixtures/*.rep.json`), 3 válidos + 17 inválidos de causa única, regenerados de forma determinista por las funciones reales y con puerta contra deriva (`UPDATE_FIXTURES=1 pnpm test`).
- **Acuerdo con el JSON Schema**: el schema publicado acepta todos los fixtures válidos y rechaza los inválidos estructurales; los fixtures semánticos se marcan como `either` y los cubre `validateRep`.

Los detectores de comportamiento (`dsh-cite-verify`, `dsh-claim-check`, `dsh-statcheck`) llevan sus propias cifras de precision/recall contra `dsh-research-bench`.

## Desarrollo

```sh
pnpm install
pnpm run typecheck     # sources + tests (TypeScript strict, exactOptionalPropertyTypes)
pnpm test              # vitest
pnpm run build         # tsc → lib/
pnpm run verify:package
UPDATE_FIXTURES=1 pnpm test   # regenerate golden fixtures after an intentional change
```

## Licencia

Apache-2.0. Sin código de terceros en tiempo de ejecución; las dependencias de desarrollo son herramientas MIT/Apache-2.0.

## Familia y agradecimientos

<details>
<summary>Desplegar todos los plugins</summary>

| Plugin | Estado |
|---|---|
| **[dsh-aqua-input-check](https://github.com/PerryLink/dsh-aqua-input-check)** |  |
| **[dsh-archive-check](https://github.com/PerryLink/dsh-archive-check)** |  |
| **[dsh-auto-review](https://github.com/PerryLink/dsh-auto-review)** |  |
| **[dsh-autotier](https://github.com/PerryLink/dsh-autotier)** | 🧊 CONGELADO — ver el README del repositorio |
| **[dsh-background-agents](https://github.com/PerryLink/dsh-background-agents)** | 🚫 RETIRADO — ver el README del repositorio |
| **[dsh-bid-ca-precheck](https://github.com/PerryLink/dsh-bid-ca-precheck)** |  |
| **[dsh-bid-qual-check](https://github.com/PerryLink/dsh-bid-qual-check)** |  |
| **[dsh-budget](https://github.com/PerryLink/dsh-budget)** | 🧊 CONGELADO — ver el README del repositorio |
| **[dsh-cert-mcp](https://github.com/PerryLink/dsh-cert-mcp)** | 🧊 CONGELADO — ver el README del repositorio |
| **[dsh-check-pack](https://github.com/PerryLink/dsh-check-pack)** |  |
| **[dsh-checkpoint-rewind](https://github.com/PerryLink/dsh-checkpoint-rewind)** |  |
| **[dsh-claude-move](https://github.com/PerryLink/dsh-claude-move)** | 🧊 CONGELADO — ver el README del repositorio |
| **[dsh-click](https://github.com/PerryLink/dsh-click)** |  |
| **[dsh-clinic](https://github.com/PerryLink/dsh-clinic)** |  |
| **[dsh-codemod](https://github.com/PerryLink/dsh-codemod)** |  |
| **[dsh-community-bench](https://github.com/PerryLink/dsh-community-bench)** | 🧊 CONGELADO — ver el README del repositorio |
| **[dsh-composer-history](https://github.com/PerryLink/dsh-composer-history)** |  |
| **[dsh-contract-stance](https://github.com/PerryLink/dsh-contract-stance)** |  |
| **[dsh-customs-doc-check](https://github.com/PerryLink/dsh-customs-doc-check)** |  |
| **[dsh-data-quality](https://github.com/PerryLink/dsh-data-quality)** | 🧊 CONGELADO — ver el README del repo |
| **[dsh-defend](https://github.com/PerryLink/dsh-defend)** | 🧊 CONGELADO — ver el README del repositorio |
| **[dsh-demurrage-ledger](https://github.com/PerryLink/dsh-demurrage-ledger)** |  |
| **[dsh-dida](https://github.com/PerryLink/dsh-dida)** |  |
| **[dsh-doublecheck](https://github.com/PerryLink/dsh-doublecheck)** |  |
| **[dsh-draw](https://github.com/PerryLink/dsh-draw)** | 🧊 CONGELADO — ver el README del repositorio |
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
| **[dsh-memento](https://github.com/PerryLink/dsh-memento)** | 🧊 CONGELADO — ver el README del repo |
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
| **[dsh-reach](https://github.com/PerryLink/dsh-reach)** | 🧊 CONGELADO — ver el README del repositorio |
| **[dsh-repair-order-qc](https://github.com/PerryLink/dsh-repair-order-qc)** |  |
| **[dsh-research-report](https://github.com/PerryLink/dsh-research-report)** |  |
| **[dsh-review-reply-check](https://github.com/PerryLink/dsh-review-reply-check)** |  |
| **[dsh-rulefile-check](https://github.com/PerryLink/dsh-rulefile-check)** |  |
| **[dsh-safety-brief-check](https://github.com/PerryLink/dsh-safety-brief-check)** |  |
| **[dsh-scaffold](https://github.com/PerryLink/dsh-scaffold)** |  |
| **[dsh-score](https://github.com/PerryLink/dsh-score)** | 🧊 CONGELADO — ver el README del repo |
| **[dsh-security-pack](https://github.com/PerryLink/dsh-security-pack)** |  |
| **[dsh-session-pin](https://github.com/PerryLink/dsh-session-pin)** | 🚫 RETIRADO — ver el README del repositorio |
| **[dsh-session-sync](https://github.com/PerryLink/dsh-session-sync)** |  |
| **[dsh-site-log-check](https://github.com/PerryLink/dsh-site-log-check)** |  |
| **[dsh-soe-decision-check](https://github.com/PerryLink/dsh-soe-decision-check)** |  |
| **[dsh-soilwater-check](https://github.com/PerryLink/dsh-soilwater-check)** |  |
| **[dsh-sop-sync-check](https://github.com/PerryLink/dsh-sop-sync-check)** |  |
| **[dsh-spc-gbt-adapter](https://github.com/PerryLink/dsh-spc-gbt-adapter)** |  |
| **[dsh-talk](https://github.com/PerryLink/dsh-talk)** |  |
| **[dsh-team-rooms](https://github.com/PerryLink/dsh-team-rooms)** | 🚫 RETIRADO — ver el README del repositorio |
| **[dsh-tender-extract](https://github.com/PerryLink/dsh-tender-extract)** |  |
| **[dsh-tender-matrix](https://github.com/PerryLink/dsh-tender-matrix)** |  |
| **[dsh-test-drive](https://github.com/PerryLink/dsh-test-drive)** |  |
| **[dsh-warranty-calc](https://github.com/PerryLink/dsh-warranty-calc)** |  |

</details>
