# dsh-research-core

**REP v1 — el protocolo compartido de evidencias de investigación, el almacén direccionado por contenido y el verificador para la familia de complementos de investigación de DeepSeek Harness.**

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![Node](https://img.shields.io/badge/node-%5E22.19.0%20%7C%7C%20%3E%3D24.9.0-brightgreen.svg)]() [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

![dsh-research-core plugin card in DeepSeek Harness Web UI](docs/assets/dsh-research-core-plugins-card-2026-12-13.png)

## Descripción general

`dsh-research-core` es la base compartida de la familia de complementos de investigación de DeepSeek Harness. Define **REP v1** (Research Evidence Protocol), proporciona un almacén de evidencias direccionado por contenido SHA-256 e incluye una CLI independiente `dsh-rep-verify` para que cualquier resultado de investigación pueda recalcularse y auditarse de forma independiente.

Al ofrecer a cada complemento de verificación, citas, estadística y revisión sistemática el mismo esquema de evidencias y sello a prueba de manipulaciones, convierte flujos de investigación con múltiples complementos en una única pista de auditoría verificable.

## Inicio rápido

Instala el paquete en tu perfil de DeepSeek Harness:

```bash
dsh plugin --profile <name> add dsh-research-core
```

Una vez montado, los complementos hermanos de investigación detectan automáticamente el servicio `ctx.researchEvidence` y escriben evidencias, instantáneas y eventos de auditoría en el almacén compartido `.research-rep`. Para verificar cualquier registro `.rep.json` exportado sin conexión:

```bash
npx dsh-rep-verify path/to/record.rep.json
```

## Capacidades principales

- **Esquema y tipos REP v1**: Define JSON Schema y tipos TypeScript para 9 entidades principales —`SourceRef`, `Snapshot`, `Anchor`, `Evidence`, `Claim`, `CheckResult`, `Artifact`, `AuditEvent` y `ReportManifest`— empaquetadas en un `ResearchRecord` `.rep.json` portátil.
- **Almacén de instantáneas direccionado por contenido**: Almacena respuestas de origen y artefactos por resumen SHA-256 en `objects/<sha256>` para que cada cita o comprobación de metadatos apunte a bytes inmutables.
- **Sello canónico de manifiesto y cadena de auditoría**: Calcula un sello JSON canónico sobre el manifiesto del registro y mantiene eventos de auditoría encadenados por hash para que cualquier manipulación sea detectable de inmediato.
- **Exportación SARIF 2.1.0**: Serializa los hallazgos de verificación en informes estándar SARIF 2.1.0 para pipelines de CI y visores de análisis de código.
- **Verificador independiente sin conexión**: Incluye la CLI `dsh-rep-verify` para volver a calcular hashes de instantáneas, reubicar citas textuales y recalcular sellos de manifiesto sin ejecutar el host.

## Cómo funciona

![dsh-research-core REP v1 architecture flow](docs/assets/dsh-research-core-flow-v5-light.svg)

1. Los complementos de investigación llaman a los métodos de `ctx.researchEvidence` para registrar fuentes, guardar instantáneas de bytes inmutables, anclar fragmentos textuales y registrar comprobaciones deterministas.
2. Cada escritura añade entradas estructuradas al almacén `.research-rep` del espacio de trabajo y enlaza secuencialmente los hashes de `AuditEvent`.
3. Cuando un flujo sella un `ResearchRecord` (`.rep.json`), `dsh-research-core` calcula un resumen canónico del manifiesto y opcionalmente conecta los hallazgos con `ctx.researchReport`.
4. `dsh-rep-verify` lee de forma independiente el archivo `.rep.json`, verifica cada hash de instantánea y anclaje de cita, e informa `verified` o lista las discrepancias exactas de integridad.

## Comandos, herramientas e interfaz

`dsh-research-core` proporciona un servicio compartido de ejecución (`ctx.researchEvidence`) y un verificador CLI en lugar de herramientas independientes de chat LLM:

| Superficie | Nombre | Propósito |
| --- | --- | --- |
| Servicio | `ctx.researchEvidence` | API compartida de almacén REP v1, instantáneas, anclajes, afirmaciones, comprobaciones, auditoría y sellado para complementos hermanos |
| Puente | `ctx.researchReport` | Integración opcional que conecta registros REP sellados con la generación de informes de investigación |
| CLI | `dsh-rep-verify` | Verificador sin conexión que recalcula sellos de manifiesto, hashes SHA-256 de instantáneas y anclajes de citas textuales |

## Configuración

El complemento funciona de inmediato sin configuración obligatoria. Las rutas opcionales del almacén, el comportamiento de sellado y las opciones de esquema se documentan en [docs/configuration.md](docs/configuration.md).

## Límites de seguridad, permisos y limitaciones conocidas

- **Almacenamiento solo local**: Escribe exclusivamente dentro del directorio `.research-rep` configurado en el espacio de trabajo activo; no realiza solicitudes de red salientes ni invoca API externas de LLM.
- **Verificación determinista**: `not_found` o la evidencia faltante se registran explícitamente como `skipped` o `unchecked`, nunca fabricados como un veredicto de aprobación o fallo.
- **Integridad frente a veracidad**: El sello del manifiesto demuestra que las instantáneas y resultados de comprobación almacenados no han sido alterados desde el sellado; no juzga de forma independiente la validez científica externa más allá de las comprobaciones registradas.

## Compatibilidad

<!-- automd:compat -->
DeepSeek Harness `>= 0.3.0-rc.4 < 0.4.0-0 || >= 0.4.0-rc.1 < 0.5.0-0` · Node.js `^22.19.0 || >=24.9.0` · OS: Windows / macOS / Linux · License: Apache-2.0
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> Descargas acumuladas en npm: **331** (2026-12-21 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-12-21:2026-12-21/dsh-research-core); conteo bruto de npm incl. CI/espejos/bots)
<!-- /automd:npm-downloads -->

## Extensiones y uso avanzado

- **Construcción de complementos compatibles con REP**: Importa los tipos TypeScript y esquemas REP v1 de `dsh-research-core` e inyecta `researchEvidence` como un servicio opcional de Cordis para que tu complemento funcione con degradación limpia si se instala de forma independiente.
- **Compuertas de auditoría en CI/CD**: Ejecuta `dsh-rep-verify` en integración continua para verificar artefactos `.rep.json` y exportar diagnósticos SARIF 2.1.0.

## Preguntas frecuentes

**¿Necesito instalar `dsh-research-core` manualmente si uso `dsh-research-pack`?**
No. `dsh-research-pack` incluye `dsh-research-core` junto con 11 complementos hermanos de investigación.

**¿Puede ejecutarse `dsh-rep-verify` sin tener DeepSeek Harness instalado?**
Sí. `dsh-rep-verify` es una CLI independiente de Node.js que lee registros `.rep.json` y verifica hashes, sellos y anclajes sin conexión.

## Ecosistema e interoperabilidad

`dsh-research-core` es la capa fundacional de la suite de complementos de investigación de DeepSeek Harness (`dsh-cite-verify`, `dsh-claim-verify`, `dsh-doc-anchor`, `dsh-statcheck`, `dsh-retraction-watch`, `dsh-repro-audit`, `dsh-sr-ledger`, `dsh-meta-analysis`, `dsh-manuscript-check`, `dsh-dataset-card`, `dsh-dmp` y más). Consulta el catálogo completo de complementos en [docs/family.md](docs/family.md).

## Desarrollo y licencia

```bash
pnpm install
pnpm test
pnpm build
```

Licenciado bajo la [Licencia Apache-2.0](LICENSE). Complemento comunitario, no afiliado a DeepSeek.

<!-- automd:footer -->
