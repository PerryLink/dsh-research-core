# dsh-research-core

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**REP v1 — DeepSeek Harness 研究プラグイン群のための共通研究証拠プロトコル、コンテンツアドレス指定ストア、オフライン検証ツール。**

![dsh-research-core plugin card in DeepSeek Harness Web UI](docs/assets/dsh-research-core-plugins-card-2026-12-13.png)

### エクスポート記録の検証

> `dsh-research-core` は共通の `ctx.researchEvidence` サービスを提供します（単体のチャットツールは登録しません）。兄弟研究プラグインと組み合わせるか、`npx dsh-rep-verify path/to/record.rep.json` でエクスポート済みの `.rep.json` をオフライン検証できます。

## 概要

`dsh-research-core` は DeepSeek Harness 研究プラグイン群の共通基盤です。**REP v1**（Research Evidence Protocol）を定義し、SHA-256 ベースのコンテンツアドレス指定証拠ストアと単体 CLI `dsh-rep-verify` を提供することで、あらゆる研究出力を独立して再計算・監査できるようにします。

検証、引用、統計、システマティックレビューの各プラグインに統一された証拠スキーマと改ざん検知シールを与えることで、複数プラグインにまたがる研究ワークフローを単一の検証可能な監査証跡に統合します。

## クイックスタート

DeepSeek Harness プロファイルにパッケージをインストールします：

```bash
dsh plugin --profile <name> add dsh-research-core
```

マウント後、兄弟研究プラグインは自動的に `ctx.researchEvidence` サービスを検出し、証拠・スナップショット・監査イベントを共通の `.research-rep` ストアに書き込みます。エクスポートされた `.rep.json` 記録をオフライン検証するには：

```bash
npx dsh-rep-verify path/to/record.rep.json
```

> **基盤サービスに関する注意**：`dsh-research-core` 自体は**単体チャットツールを登録しません**。チャットで検証を実行するには `dsh-cite-verify`、`dsh-statcheck`、`dsh-claim-verify`、`dsh-grant-cn` などの兄弟プラグインと組み合わせてください。

## 主な機能

- **REP v1 スキーマと型定義**：9 つの主要エンティティ（`SourceRef`、`Snapshot`、`Anchor`、`Evidence`、`Claim`、`CheckResult`、`Artifact`、`AuditEvent`、`ReportManifest`）の JSON Schema と TypeScript 型を定義し、ポータブルな `.rep.json` `ResearchRecord` にまとめます。
- **コンテンツアドレス指定スナップショットストア**：ソース応答や成果物を SHA-256 ダイジェストで `objects/<sha256>` に保存し、すべての引用やメタデータ検証が不変バイト列を参照するようにします。
- **正規化マニフェストシールと監査チェーン**：レコードマニフェストの正規化 JSON シールを計算し、ハッシュ連鎖された監査イベントを維持して改ざんを即座に検知します。
- **SARIF 2.1.0 エクスポート**：検証結果を標準 SARIF 2.1.0 レポートへシリアライズし、CI パイプラインやコードスキャンビューアと連携します。
- **単体オフライン検証ツール**：`dsh-rep-verify` CLI により、ホストを起動せずにスナップショットの再ハッシュ、逐語引用の再照合、マニフェストシールの再計算を実行できます。

## 動作の仕組み

![dsh-research-core REP v1 architecture flow](docs/assets/dsh-research-core-flow-v5-light.svg)

1. 研究プラグインが `ctx.researchEvidence` を呼び出し、ソース登録、不変バイトスナップショット保存、逐語アンカー付与、決定論的チェック結果の記録を行います。
2. 各書き込みはワークスペースの `.research-rep` ストアへ構造化エントリを追記し、`AuditEvent` ハッシュを順次連結します。
3. ワークフローが `ResearchRecord`（`.rep.json`）をシールする際、`dsh-research-core` は正規化マニフェストダイジェストを計算し、必要に応じて `ctx.researchReport` へ橋渡しします。
4. `dsh-rep-verify` は `.rep.json` を独立して読み込み、すべてのスナップショットハッシュと引用アンカーを検証して `verified` または正確な不一致項目を報告します。

## コマンド・ツール・UI

`dsh-research-core` は独立した LLM チャットツールではなく、共通ランタイムサービス（`ctx.researchEvidence`）と CLI 検証ツールを提供します：

| サーフェス | 名称 | 目的 |
| --- | --- | --- |
| サービス | `ctx.researchEvidence` | 兄弟プラグイン向け REP v1 ストア・スナップショット・アンカー・主張・チェック・監査・シール API |
| ブリッジ | `ctx.researchReport` | シール済み REP 記録を研究レポート生成へ橋渡しする任意連携 |
| CLI | `dsh-rep-verify` | マニフェストシール、スナップショット SHA-256 ハッシュ、逐語引用アンカーを再計算するオフライン検証ツール |

## 設定

必須設定なしでそのまま動作します。任意のストアパス、シール動作、スキーマ設定は [docs/configuration.md](docs/configuration.md) を参照してください。

## セキュリティ境界・権限・既知の制限

- **ローカル専用ストレージ**：アクティブなワークスペース内の `.research-rep` ディレクトリにのみ書き込みます。外部ネットワーク通信や外部 LLM API 呼び出しは行いません。
- **決定論的検証**：`not_found` や証拠不足は明示的に `skipped` または `unchecked` として記録され、合格・不合格を捏造しません。
- **完全性と真実性の区別**：マニフェストシールは保存済みスナップショットと検証結果がシール後に改ざんされていないことを証明しますが、記録されたチェックを超える外部の科学的妥当性を独立して判断するものではありません。

## 互換性

DeepSeek Harness `>=0.3.0-rc.4 <0.4.0-0 || >=0.4.0-alpha.1 <0.5.0-0`（`0.4.1-alpha.1` PTC デフォルトモード対応）· Node.js `^24.22.3 || >=26.13.1` · OS: Windows / macOS / Linux · ライセンス: Apache-2.0

## 拡張と高度な利用

- **REP 対応プラグインの構築**：`dsh-research-core` から REP v1 TypeScript 型とスキーマをインポートし、`researchEvidence` を任意の Cordis サービスとして注入することで、単体導入時も安全にフォールバックできます。
- **CI/CD 監査ゲート**：CI 環境で `dsh-rep-verify` を実行し、`.rep.json` 成果物を検証して SARIF 2.1.0 診断を出力できます。

## よくある質問

**`dsh-research-pack` を使っている場合、`dsh-research-core` を手動でインストールする必要がありますか？**
いいえ。`dsh-research-pack` には `dsh-research-core` と 11 個の兄弟研究プラグインが含まれています。

**DeepSeek Harness がなくても `dsh-rep-verify` は実行できますか？**
はい。`dsh-rep-verify` は独立した Node.js CLI であり、`.rep.json` のハッシュ・シール・アンカーをオフライン検証できます。

## エコシステムと相互運用性

`dsh-research-core` は DeepSeek Harness 研究プラグイン群（`dsh-cite-verify`、`dsh-claim-verify`、`dsh-doc-anchor`、`dsh-statcheck`、`dsh-retraction-watch`、`dsh-repro-audit`、`dsh-sr-ledger`、`dsh-meta-analysis`、`dsh-manuscript-check`、`dsh-dataset-card`、`dsh-dmp` など）の基盤レイヤーです。一覧は [docs/family.md](docs/family.md) を参照してください。

## 開発とライセンス

```bash
pnpm install
pnpm test
pnpm build
```

[Apache-2.0 ライセンス](LICENSE)の下で公開されています。コミュニティプラグインであり、DeepSeek 公式とは無関係です。
