# dsh-research-core

**REP v1 — o Research Evidence Protocol compartilhado, o armazenamento endereçado por conteúdo e o verificador para a família de plugins de pesquisa do DeepSeek Harness.**

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![Node](https://img.shields.io/badge/node-%5E22.19.0%20%7C%7C%20%3E%3D24.9.0-brightgreen.svg)]() [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

![dsh-research-core plugin card in DeepSeek Harness Web UI](docs/assets/dsh-research-core-plugins-card-2026-12-13.png)

## Visão geral

`dsh-research-core` é a base compartilhada sob a família de plugins de pesquisa do DeepSeek Harness. Ele define o **REP v1** (Research Evidence Protocol), fornece um armazenamento de evidências endereçado por conteúdo SHA-256 e inclui a CLI independente `dsh-rep-verify` para que qualquer resultado de pesquisa possa ser recalculado e auditado independentemente.

Ao fornecer a cada plugin de verificação, citação, estatística e revisão sistemática o mesmo esquema de evidências e selo à prova de adulteração, ele transforma fluxos de pesquisa com múltiplos plugins em uma única trilha de auditoria verificável.

## Início rápido

Instale o pacote no seu perfil DeepSeek Harness:

```bash
dsh plugin --profile <name> add dsh-research-core
```

Uma vez montado, os plugins irmãos de pesquisa detectam automaticamente o serviço `ctx.researchEvidence` e gravam evidências, snapshots e eventos de auditoria no armazenamento compartilhado `.research-rep`. Para verificar qualquer registro `.rep.json` exportado offline:

```bash
npx dsh-rep-verify path/to/record.rep.json
```

## Recursos principais

- **Esquema e tipos REP v1**: Define JSON Schema e tipos TypeScript para 9 entidades centrais — `SourceRef`, `Snapshot`, `Anchor`, `Evidence`, `Claim`, `CheckResult`, `Artifact`, `AuditEvent` e `ReportManifest` — empacotadas em um `ResearchRecord` `.rep.json` portátil.
- **Armazenamento de snapshots endereçado por conteúdo**: Armazena respostas de origem e artefatos por resumo SHA-256 em `objects/<sha256>` para que cada citação ou verificação de metadados aponte para bytes imutáveis.
- **Selo canônico de manifesto e cadeia de auditoria**: Calcula um selo JSON canônico sobre o manifesto do registro e mantém eventos de auditoria encadeados por hash para que adulterações sejam imediatamente detectáveis.
- **Exportação SARIF 2.1.0**: Serializa achados de verificação em relatórios padrão SARIF 2.1.0 para pipelines de CI e visualizadores de análise de código.
- **Verificador offline independente**: Inclui a CLI `dsh-rep-verify` para recalcular hashes de snapshots, relocalizar citações literais e recalcular selos de manifesto sem executar o host.

## Como funciona

![dsh-research-core REP v1 architecture flow](docs/assets/dsh-research-core-flow-v5-light.svg)

1. Os plugins de pesquisa chamam métodos de `ctx.researchEvidence` para registrar fontes, armazenar snapshots imutáveis de bytes, ancorar trechos literais e registrar verificações determinísticas.
2. Cada gravação adiciona entradas estruturadas ao armazenamento `.research-rep` do espaço de trabalho e encadeia sequencialmente os hashes de `AuditEvent`.
3. Quando um fluxo sela um `ResearchRecord` (`.rep.json`), `dsh-research-core` calcula um resumo canônico do manifesto e opcionalmente conecta achados a `ctx.researchReport`.
4. `dsh-rep-verify` lê o arquivo `.rep.json` independentemente, verifica cada hash de snapshot e âncora de citação e relata `verified` ou lista as divergências exatas de integridade.

## Comandos, ferramentas e interface

`dsh-research-core` fornece um serviço compartilhado de execução (`ctx.researchEvidence`) e um verificador CLI em vez de ferramentas independentes de chat LLM:

| Superfície | Nome | Finalidade |
| --- | --- | --- |
| Serviço | `ctx.researchEvidence` | API compartilhada de armazenamento REP v1, snapshots, âncoras, afirmações, verificações, auditoria e selagem para plugins irmãos |
| Ponte | `ctx.researchReport` | Integração opcional conectando registros REP selados à geração de relatórios de pesquisa |
| CLI | `dsh-rep-verify` | Verificador offline que recalcula selos de manifesto, hashes SHA-256 de snapshots e âncoras de citações literais |

## Configuração

O plugin funciona imediatamente com zero configuração obrigatória. Caminhos opcionais de armazenamento, comportamento de selagem e opções de esquema estão documentados em [docs/configuration.md](docs/configuration.md).

## Limites de segurança, permissões e limitações conhecidas

- **Armazenamento somente local**: Grava exclusivamente dentro do diretório `.research-rep` configurado no espaço de trabalho ativo; não faz requisições de rede de saída e não invoca APIs externas de LLM.
- **Verificação determinística**: `not_found` ou evidências ausentes são registrados explicitamente como `skipped` ou `unchecked`, nunca fabricados como veredito de aprovação ou reprovação.
- **Integridade vs. veracidade**: O selo do manifesto prova que os snapshots e resultados de verificação armazenados não foram alterados desde a selagem; não julga independentemente a validade científica externa além das verificações registradas.

## Compatibilidade

<!-- automd:compat -->
DeepSeek Harness `>= 0.3.0-rc.4 < 0.4.0-0 || >= 0.4.0-rc.1 < 0.5.0-0` · Node.js `^22.19.0 || >=24.9.0` · OS: Windows / macOS / Linux · License: Apache-2.0
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> Downloads acumulados no npm: **331** (2026-12-21 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-12-21:2026-12-21/dsh-research-core); contagem bruta do npm incl. CI/espelhos/bots)
<!-- /automd:npm-downloads -->

## Extensões e uso avançado

- **Construção de plugins compatíveis com REP**: Importe os tipos TypeScript e esquemas REP v1 de `dsh-research-core` e injete `researchEvidence` como serviço opcional do Cordis para que seu plugin degrade de forma limpa quando instalado isoladamente.
- **Portas de auditoria em CI/CD**: Execute `dsh-rep-verify` em integração contínua para verificar artefatos `.rep.json` e exportar diagnósticos SARIF 2.1.0.

## Perguntas frequentes

**Preciso instalar `dsh-research-core` manualmente se eu usar `dsh-research-pack`?**
Não. `dsh-research-pack` empacota `dsh-research-core` junto com 11 plugins irmãos de pesquisa.

**O `dsh-rep-verify` pode ser executado sem o DeepSeek Harness instalado?**
Sim. `dsh-rep-verify` é uma CLI independente em Node.js que lê registros `.rep.json` e verifica hashes, selos e âncoras offline.

## Ecossistema e interoperabilidade

`dsh-research-core` é a camada fundamental da suíte de plugins de pesquisa do DeepSeek Harness (`dsh-cite-verify`, `dsh-claim-verify`, `dsh-doc-anchor`, `dsh-statcheck`, `dsh-retraction-watch`, `dsh-repro-audit`, `dsh-sr-ledger`, `dsh-meta-analysis`, `dsh-manuscript-check`, `dsh-dataset-card`, `dsh-dmp` e mais). Veja o catálogo completo de plugins em [docs/family.md](docs/family.md).

## Desenvolvimento e licença

```bash
pnpm install
pnpm test
pnpm build
```

Licenciado sob a [Licença Apache-2.0](LICENSE). Plugin comunitário, sem afiliação com a DeepSeek.

<!-- automd:footer -->
