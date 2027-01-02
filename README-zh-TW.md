# dsh-research-core

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**REP v1 —— DeepSeek Harness 科研外掛家族的共用研究證據協議、內容尋址儲存與離線校驗器。**

![dsh-research-core plugin card in DeepSeek Harness Web UI](docs/assets/dsh-research-core-plugins-card-2026-12-13.png)

### 離線校驗匯出記錄

> `dsh-research-core` 提供共用的 `ctx.researchEvidence` 服務（不註冊獨立對話工具）。可搭配兄弟科研外掛使用，或直接以 `npx dsh-rep-verify path/to/record.rep.json` 離線覆核已匯出的 `.rep.json` 記錄。

## 概覽

`dsh-research-core` 是 DeepSeek Harness 科研外掛家族的共用基礎層。它定義 **REP v1**（Research Evidence Protocol），提供基於 SHA-256 的內容尋址證據儲存，並隨附獨立的 `dsh-rep-verify` CLI，讓任何研究輸出都能被獨立複算與稽核。

透過讓所有核驗、引文、統計與系統綜述外掛共用同一套證據 Schema 與防篡改封印，它將多外掛協作的研究流程轉化為單一可驗證的稽核軌跡。

## 快速開始

在 DeepSeek Harness 設定檔中安裝套件：

```bash
dsh plugin --profile <name> add dsh-research-core
```

掛載完成後，兄弟科研外掛會自動偵測 `ctx.researchEvidence` 服務，並將證據、快照與稽核事件寫入共用的 `.research-rep` 儲存目錄。離線覆核任一匯出的 `.rep.json` 記錄：

```bash
npx dsh-rep-verify path/to/record.rep.json
```

> **基礎服務說明**：`dsh-research-core` 本身**不註冊獨立對話工具**——請搭配兄弟科研外掛（如 `dsh-cite-verify`、`dsh-statcheck`、`dsh-claim-verify` 或 `dsh-grant-cn`）在對話中執行核驗。

## 核心能力

- **REP v1 Schema 與型別**：為 9 大核心實體（`SourceRef`、`Snapshot`、`Anchor`、`Evidence`、`Claim`、`CheckResult`、`Artifact`、`AuditEvent`、`ReportManifest`）定義 JSON Schema 與 TypeScript 型別，封裝為可攜式 `.rep.json` `ResearchRecord`。
- **內容尋址快照儲存**：以 SHA-256 摘要將來源回應與產物存入 `objects/<sha256>`，確保每條引文或中繼資料檢查皆指向不可變位元組。
- **規範化清單封印與稽核鏈**：對記錄清單計算規範化 JSON 封印並維護雜湊鏈結的稽核事件，任何篡改皆可立即偵測。
- **SARIF 2.1.0 匯出**：將核驗結果序列化為標準 SARIF 2.1.0 報告，便於整合 CI 管線與程式碼掃描檢視器。
- **獨立離線校驗器**：內建 `dsh-rep-verify` CLI，無需啟動宿主即可重算快照雜湊、重新定位逐字引文並覆核清單封印。

## 運作原理

![dsh-research-core REP v1 architecture flow](docs/assets/dsh-research-core-flow-v5-light.svg)

1. 科研外掛呼叫 `ctx.researchEvidence` 方法登記來源、儲存不可變位元組快照、錨定逐字片段並記錄確定性檢查結果。
2. 每次寫入皆將結構化條目附加至工作區的 `.research-rep` 儲存並依序串接 `AuditEvent` 雜湊。
3. 當流程封印 `ResearchRecord`（`.rep.json`）時，`dsh-research-core` 計算規範化清單摘要，並可選擇性橋接至 `ctx.researchReport`。
4. `dsh-rep-verify` 獨立讀取 `.rep.json` 檔案、校驗所有快照雜湊與引文錨點，回報 `verified` 或列出確切的完整性不符項目。

## 命令、工具與介面

`dsh-research-core` 提供共用執行期服務（`ctx.researchEvidence`）與獨立校驗 CLI，而非獨立 LLM 對話工具：

| 介面 | 名稱 | 用途 |
| --- | --- | --- |
| 服務 | `ctx.researchEvidence` | 供兄弟外掛使用的 REP v1 儲存、快照、錨點、主張、檢查、稽核與封印 API |
| 橋接 | `ctx.researchReport` | 可選整合，將已封印 REP 記錄橋接至研究報告產生流程 |
| CLI | `dsh-rep-verify` | 離線校驗器，重算清單封印、快照 SHA-256 雜湊與逐字引文錨點 |

## 設定

開箱即用，無需必填設定。選用的儲存路徑、封印行為與 Schema 選項請參閱 [docs/configuration.md](docs/configuration.md)。

## 安全邊界、權限與已知限制

- **僅限本機儲存**：僅寫入工作區內設定的 `.research-rep` 目錄；不發起外部網路請求，也不呼叫外部 LLM API。
- **確定性核驗**：`not_found` 或缺少證據會明確記為 `skipped` 或 `unchecked`，絕不捏造通過或失敗判定。
- **完整性不等於真實性**：清單封印證明已存快照與檢查結果自封印後未被更動，但不對已記錄檢查之外的外部科學真實性作獨立判斷。

## 相容性

DeepSeek Harness `>=0.3.0-rc.4 <0.4.0-0 || >=0.4.0-alpha.1 <0.5.0-0`（已適配 `0.4.1-alpha.1` PTC 預設模式）· Node.js `^24.22.3 || >=26.13.1` · 系統：Windows / macOS / Linux · 授權：Apache-2.0

## 擴充與進階用法

- **開發相容 REP 的外掛**：從 `dsh-research-core` 匯入 REP v1 TypeScript 型別與 Schema，並將 `researchEvidence` 作為可選 Cordis 服務注入，以便單獨安裝時平滑降級。
- **CI/CD 稽核閘門**：在持續整合管線中執行 `dsh-rep-verify` 校驗 `.rep.json` 產物並輸出 SARIF 2.1.0 診斷報告。

## 常見問題

**如果已使用 `dsh-research-pack`，還需要手動安裝 `dsh-research-core` 嗎？**
不需要。`dsh-research-pack` 已一併打包 `dsh-research-core` 與其餘 11 個兄弟科研外掛。

**未安裝 DeepSeek Harness 時可以執行 `dsh-rep-verify` 嗎？**
可以。`dsh-rep-verify` 是獨立的 Node.js CLI，可離線讀取 `.rep.json` 並覆核雜湊、封印與引文錨點。

## 生態與互通性

`dsh-research-core` 是 DeepSeek Harness 科研外掛套件的基礎層（包含 `dsh-cite-verify`、`dsh-claim-verify`、`dsh-doc-anchor`、`dsh-statcheck`、`dsh-retraction-watch`、`dsh-repro-audit`、`dsh-sr-ledger`、`dsh-meta-analysis`、`dsh-manuscript-check`、`dsh-dataset-card`、`dsh-dmp` 等）。完整目錄請見 [docs/family.md](docs/family.md)。

## 開發與授權

```bash
pnpm install
pnpm test
pnpm build
```

採用 [Apache-2.0 授權](LICENSE)。本專案為社群外掛，與 DeepSeek 官方無關。
