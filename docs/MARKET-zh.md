# 科研证据协议（REP v1）

> **一套协议、一个内容寻址存储、一个离线校验器：让 DSH 科研插件家族说出同一种可复算的证据语言。**

![dsh-research-core 插件卡片](assets/dsh-research-core-plugins-card-2026-12-13.png)

## 解决什么问题

多插件科研工作流中，引文核验、统计检查、证据锚定与系统综述往往各写各的格式，审稿人无法复算结论是否来自真实快照。`dsh-research-core` 定义 **REP v1（Research Evidence Protocol）** JSON Schema 与九大 TypeScript 实体类型，并提供基于 SHA-256 的本地内容寻址存储与规范化 JSON 封印，把多插件输出收拢为单一可审计的 `.rep.json` 证据链。

## 核心亮点

- **九大核心实体协议**：统一 `SourceRef`、`Snapshot`、`Anchor`、`Evidence`、`Claim`、`CheckResult`、`Artifact`、`AuditEvent` 与 `ReportManifest` 结构。
- **SHA-256 内容寻址存储**：源响应与产物写入 `objects/<sha256>`，逐字引文与元数据核验始终绑定不可变字节。
- **规范化封印与哈希审计链**：对清单计算规范化 JSON 封印并串联 `AuditEvent` 哈希链，任何字节改动均可即时检出。
- **SARIF 2.1.0 与离线 CLI**：内建 `dsh-rep-verify` 离线复核 CLI，不启动宿主也能重算哈希、定位引文锚点并输出 SARIF 2.1.0 诊断。

## 架构与数据流

![REP v1 架构流图](assets/dsh-research-core-flow-v5-light.svg)

## 安装与搭配

```bash
dsh plugin --profile <name> add dsh-research-core
npx dsh-rep-verify path/to/record.rep.json
```

> `dsh-research-core` 提供共享服务 `ctx.researchEvidence`（不注册独立对话工具），推荐与 `dsh-cite-verify`、`dsh-statcheck`、`dsh-claim-verify`、`dsh-research-report` 搭配使用，或直接安装一站式套件 `dsh-research-pack`。

## 安全边界与权限

- 仅读写当前工作区 `.research-rep` 目录，零外联请求、零外部模型调用、零遥测。
- 缺失证据诚实记为 `skipped` 或 `unchecked`，绝不伪造通过结论。
- 声明能力：`tools:register`、`fs:read`、`fs:write`；协议：`Apache-2.0`。
