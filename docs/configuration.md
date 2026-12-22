# Configuration / 配置说明

`dsh-research-core` 通过 `cordis.patch.yml` 挂载本地证据服务 `ctx.researchEvidence`，使用零外部依赖的本地内容寻址存储（默认目录 `.research-rep`）。

## 1. 服务与存储配置

| 项 | 默认值 | 说明 |
|---|---|---|
| `rootDir` | `.research-rep` | 内容寻址对象（`objects/<sha256>`）、日志与封印清单（`.rep.json`）的本地存储根目录 |
| `bridgeResearchReport` | 按宿主挂载自动探测 | 若 profile 同时挂载了 `ctx.researchReport`，自动提供结构化桥接 |

## 2. 独立校验 CLI

| 命令 | 说明 |
|---|---|
| `dsh-rep-verify <file.rep.json>` | 离线重新计算规范 JSON 封印哈希、校验所有快照 SHA-256 与逐字引文锚点，输出 `verified` 或 `failed` |
| `dsh-rep-verify --version` | 输出当前协议包版本号 |
