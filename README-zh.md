# dsh-research-core

**REP v1 —— DeepSeek Harness 科研插件家族共享的研究证据协议、内容寻址存储与离线校验器。**

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![Node](https://img.shields.io/badge/node-%5E22.19.0%20%7C%7C%20%3E%3D24.9.0-brightgreen.svg)]() [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[English](README.md)

![dsh-research-core 在 DeepSeek Harness Web UI 中的插件卡片](docs/assets/dsh-research-core-plugins-card-2026-12-13.png)

<!-- automd:npm-downloads -->
> npm 累计下载量：**331**（2026-12-21 至 2026-12-21，[官方 API 核验](https://api.npmjs.org/downloads/point/2026-12-21:2026-12-21/dsh-research-core)；npm 官方口径，含 CI/镜像/爬虫）
<!-- /automd:npm-downloads -->

## 简介

`dsh-research-core` 是 DeepSeek Harness 科研插件家族的底层共享协议层。它定义了 **REP v1**（Research Evidence Protocol，研究证据协议），提供基于 SHA-256 的内容寻址证据库，并内置独立的 `dsh-rep-verify` 命令行校验工具，让任意科研核验产物都可离线复算、可审计。

通过为引用核验、论断核对、统计复核、系统综述等插件提供统一的证据数据结构与防篡改封签，整个科研工作流得以沉淀为一条完整、可复核的证据链。

## 快速上手

在 DeepSeek Harness 配置中安装该插件：

```bash
dsh plugin --profile <name> add dsh-research-core
```

挂载后，同系列科研插件会自动发现 `ctx.researchEvidence` 服务，并将证据、快照与审计事件写入共享的 `.research-rep` 目录。离线复核任意导出的 `.rep.json` 记录：

```bash
npx dsh-rep-verify path/to/record.rep.json
```

## 核心能力

- **REP v1 协议与类型体系**：为 `SourceRef`、`Snapshot`、`Anchor`、`Evidence`、`Claim`、`CheckResult`、`Artifact`、`AuditEvent` 与 `ReportManifest` 共 9 类实体提供 JSON Schema 与 TypeScript 类型，统一封装为 `.rep.json` 交换文件。
- **内容寻址快照存储**：按 SHA-256 摘要将原始响应与产物存入 `objects/<sha256>`，确保每条引文或元数据核验均指向不可变字节。
- **规范 JSON 封签与哈希审计链**：对记录清单计算规范化 JSON 封签，并按顺序串联 `AuditEvent` 哈希链，任何事后篡改都会立即暴露。
- **SARIF 2.1.0 导出**：将核验问题序列化为标准 SARIF 2.1.0 报告，便于接入 CI 流水线与代码审查视图。
- **独立离线校验 CLI**：提供 `dsh-rep-verify` 命令，无需启动宿主即可重算快照哈希、回查原文锚点并复核清单封签。

## 工作原理

![dsh-research-core REP v1 架构流程图](docs/assets/dsh-research-core-flow-v5-light.svg)

1. 各科研插件通过 `ctx.researchEvidence` 注册来源、写入不可变字节快照、记录原文锚点与确定性检查结果。
2. 每次写入均以结构化方式追加至工作区 `.research-rep` 存储，并按哈希链串联审计事件。
3. 当流程封存 `ResearchRecord`（`.rep.json`）时，插件计算规范清单摘要，并按需桥接至 `ctx.researchReport`。
4. `dsh-rep-verify` 离线读取 `.rep.json`，逐一复算快照哈希与原文锚点，输出 `verified` 或精确列出完整性异常。

## 命令、工具与界面

`dsh-research-core` 提供共享运行时服务（`ctx.researchEvidence`）与离线校验 CLI，不直接注册独立的对话工具：

| 入口类型 | 名称 | 用途 |
| --- | --- | --- |
| 运行时服务 | `ctx.researchEvidence` | 为同系列科研插件提供 REP v1 存储、快照、锚点、论断、核验、审计与封签接口 |
| 可选桥接 | `ctx.researchReport` | 将封存后的 REP 记录桥接至研究报告生成服务 |
| 命令行工具 | `dsh-rep-verify` | 离线重算清单封签、快照 SHA-256 哈希与原文引述锚点 |

## 配置

插件默认零配置即可运行。关于证据库路径、封签策略及 Schema 选项的完整参数说明，请参阅 [docs/configuration.md](docs/configuration.md)。

## 安全边界、权限与已知限制

- **纯本地存储**：仅读写当前工作区指定的 `.research-rep` 目录，不发起外部网络请求，不调用外部大模型接口。
- **确定性核验语义**：`not_found` 或缺失证据均明确记为 `skipped` 或 `unchecked`，绝不伪造通过或失败结论。
- **完整性边界**：清单封签仅保证所存快照与核验结果自封存后未被篡改，不替代研究者对原始科学结论本身的同行评议。

## 兼容性

<!-- automd:compat -->
DeepSeek Harness `>= 0.3.0-rc.4 < 0.4.0-0 || >= 0.4.0-alpha.1 < 0.5.0-0` · Node.js `^22.19.0 || >=24.9.0` · 系统：Windows / macOS / Linux · 许可证：Apache-2.0
<!-- automd:compat -->

## 扩展与进阶

- **开发 REP 兼容插件**：从 `dsh-research-core` 导入 REP v1 类型与 Schema，并将 `researchEvidence` 声明为可选 Cordis 服务，使插件在独立安装时也能优雅降级。
- **接入 CI 审计门禁**：在自动化流水线中运行 `dsh-rep-verify` 校验 `.rep.json` 产物并输出 SARIF 2.1.0 诊断报告。

## FAQ

**如果已安装 `dsh-research-pack`，还需要单独安装 `dsh-research-core` 吗？**
不需要。`dsh-research-pack` 已内置 `dsh-research-core` 及另外 11 个核心科研插件。

**`dsh-rep-verify` 能否在未安装 DeepSeek Harness 的机器上运行？**
可以。`dsh-rep-verify` 是独立的 Node.js 命令行工具，可离线读取 `.rep.json` 并完成全部哈希与封签复核。

## 生态与互操作

`dsh-research-core` 是 DeepSeek Harness 科研插件家族（`dsh-cite-verify`、`dsh-claim-verify`、`dsh-doc-anchor`、`dsh-statcheck`、`dsh-retraction-watch`、`dsh-repro-audit`、`dsh-sr-ledger`、`dsh-meta-analysis`、`dsh-manuscript-check`、`dsh-dataset-card`、`dsh-dmp` 等）的共同底座。完整插件目录请参阅 [docs/family.md](docs/family.md)。

## 开发与许可证

```bash
pnpm install
pnpm test
pnpm build
```

基于 [Apache-2.0 许可证](LICENSE) 开源。社区插件，与 DeepSeek 官方无关。

<!-- automd:footer -->
