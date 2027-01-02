# dsh-research-core

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**REP v1 — DeepSeek Harness 연구 플러그인 제품군을 위한 공유 연구 증거 프로토콜, 콘텐츠 주소 지정 저장소 및 오프라인 검증기.**

![dsh-research-core plugin card in DeepSeek Harness Web UI](docs/assets/dsh-research-core-plugins-card-2026-12-13.png)

### 내보낸 기록 검증

> `dsh-research-core`는 공유 `ctx.researchEvidence` 서비스를 제공합니다(단독 채팅 도구 없음). 형제 연구 플러그인과 함께 사용하거나 `npx dsh-rep-verify path/to/record.rep.json`으로 내보낸 `.rep.json`을 오프라인 검증하세요.

## 개요

`dsh-research-core`는 DeepSeek Harness 연구 플러그인 제품군의 공통 기반입니다. **REP v1**(Research Evidence Protocol)을 정의하고 SHA-256 기반 콘텐츠 주소 지정 증거 저장소와 독립형 `dsh-rep-verify` CLI를 제공하여 모든 연구 결과물을 독립적으로 재계산하고 감사할 수 있게 합니다.

검증, 인용, 통계, 체계적 문헌고찰 플러그인에 동일한 증거 스키마와 변조 방지 봉인을 제공함으로써 다중 플러그인 연구 워크플로를 단일 검증 가능 감사 추적으로 통합합니다.

## 빠른 시작

DeepSeek Harness 프로필에 패키지를 설치합니다:

```bash
dsh plugin --profile <name> add dsh-research-core
```

마운트되면 형제 연구 플러그인이 자동으로 `ctx.researchEvidence` 서비스를 감지하여 증거, 스냅샷 및 감사 이벤트를 공유 `.research-rep` 저장소에 기록합니다. 내보낸 `.rep.json` 기록을 오프라인으로 검증하려면:

```bash
npx dsh-rep-verify path/to/record.rep.json
```

> **기반 서비스 안내**: `dsh-research-core` 자체는 **단독 채팅 도구를 등록하지 않습니다**. 채팅에서 검증을 실행하려면 `dsh-cite-verify`, `dsh-statcheck`, `dsh-claim-verify`, `dsh-grant-cn` 등 형제 연구 플러그인과 함께 사용하세요.

## 핵심 기능

- **REP v1 스키마 및 타입**: 9개 핵심 엔티티(`SourceRef`, `Snapshot`, `Anchor`, `Evidence`, `Claim`, `CheckResult`, `Artifact`, `AuditEvent`, `ReportManifest`)에 대한 JSON Schema와 TypeScript 타입을 정의하고 이식 가능한 `.rep.json` `ResearchRecord`로 묶습니다.
- **콘텐츠 주소 지정 스냅샷 저장소**: 원본 응답과 산출물을 SHA-256 다이제스트로 `objects/<sha256>`에 저장하여 모든 인용 및 메타데이터 검증이 불변 바이트를 가리키도록 합니다.
- **정규 매니페스트 봉인 및 감사 체인**: 기록 매니페스트의 정규 JSON 봉인을 계산하고 해시 체인 감사 이벤트를 유지하여 변조를 즉시 탐지합니다.
- **SARIF 2.1.0 내보내기**: CI 파이프라인 및 코드 스캐닝 뷰어를 위해 검증 결과를 표준 SARIF 2.1.0 보고서로 직렬화합니다.
- **독립형 오프라인 검증기**: `dsh-rep-verify` CLI를 통해 호스트를 실행하지 않고도 스냅샷 재해시, 원문 인용 재탐색, 매니페스트 봉인 재계산을 수행합니다.

## 작동 방식

![dsh-research-core REP v1 architecture flow](docs/assets/dsh-research-core-flow-v5-light.svg)

1. 연구 플러그인이 `ctx.researchEvidence` 메서드를 호출해 출처를 등록하고 불변 바이트 스냅샷을 저장하며 원문 구간을 앵커링하고 결정론적 검사 결과를 기록합니다.
2. 각 쓰기는 워크스페이스의 `.research-rep` 저장소에 구조화된 항목을 추가하고 `AuditEvent` 해시를 순차 연결합니다.
3. 워크플로가 `ResearchRecord`(`.rep.json`)를 봉인하면 `dsh-research-core`가 정규 매니페스트 다이제스트를 계산하고 선택적으로 `ctx.researchReport`와 브리지합니다.
4. `dsh-rep-verify`는 `.rep.json` 파일을 독립적으로 읽어 모든 스냅샷 해시와 인용 앵커를 확인하고 `verified` 또는 정확한 무결성 불일치를 보고합니다.

## 명령어, 도구 및 UI

`dsh-research-core`는 독립형 LLM 채팅 도구 대신 공유 런타임 서비스(`ctx.researchEvidence`)와 CLI 검증기를 제공합니다:

| 인터페이스 | 이름 | 목적 |
| --- | --- | --- |
| 서비스 | `ctx.researchEvidence` | 형제 플러그인용 공유 REP v1 저장소, 스냅샷, 앵커, 주장, 검사, 감사, 봉인 API |
| 브리지 | `ctx.researchReport` | 봉인된 REP 기록을 연구 보고서 생성에 연결하는 선택적 통합 |
| CLI | `dsh-rep-verify` | 매니페스트 봉인, 스냅샷 SHA-256 해시, 원문 인용 앵커를 재계산하는 오프라인 검증기 |

## 설정

필수 설정 없이 즉시 동작합니다. 선택적 저장소 경로, 봉인 동작 및 스키마 옵션은 [docs/configuration.md](docs/configuration.md)에 문서화되어 있습니다.

## 보안 경계, 권한 및 알려진 제한 사항

- **로컬 전용 저장소**: 활성 워크스페이스의 지정된 `.research-rep` 디렉터리 내부에만 쓰며 외부 네트워크 요청이나 외부 LLM API 호출을 하지 않습니다.
- **결정론적 검증**: `not_found` 또는 증거 누락은 통과/실패로 꾸미지 않고 명시적으로 `skipped` 또는 `unchecked`로 기록합니다.
- **무결성 대 진실성**: 매니페스트 봉인은 저장된 스냅샷과 검사 결과가 봉인 이후 변경되지 않았음을 증명할 뿐, 기록된 검사를 넘어선 외부 과학적 타당성을 독립적으로 판정하지 않습니다.

## 호환성

DeepSeek Harness `>=0.3.0-rc.4 <0.4.0-0 || >=0.4.0-alpha.1 <0.5.0-0`(`0.4.1-alpha.1` PTC 기본 모드 지원) · Node.js `^24.22.3 || >=26.13.1` · OS: Windows / macOS / Linux · 라이선스: Apache-2.0

## 확장 및 고급 사용법

- **REP 호환 플러그인 개발**: `dsh-research-core`에서 REP v1 TypeScript 타입과 스키마를 가져오고 `researchEvidence`를 선택적 Cordis 서비스로 주입하여 단독 설치 시에도 깔끔하게 동작하게 만드세요.
- **CI/CD 감사 게이트**: 지속적 통합에서 `dsh-rep-verify`를 실행해 `.rep.json` 산출물을 검증하고 SARIF 2.1.0 진단을 내보냅니다.

## 자주 묻는 질문

**`dsh-research-pack`을 사용하는 경우 `dsh-research-core`를 수동으로 설치해야 하나요?**
아니요. `dsh-research-pack`은 `dsh-research-core`와 11개의 형제 연구 플러그인을 함께 번들합니다.

**DeepSeek Harness가 설치되어 있지 않아도 `dsh-rep-verify`를 실행할 수 있나요?**
예. `dsh-rep-verify`는 독립형 Node.js CLI로 `.rep.json` 기록을 오프라인에서 읽고 해시, 봉인, 앵커를 검증합니다.

## 생태계 및 상호운용성

`dsh-research-core`는 DeepSeek Harness 연구 플러그인 제품군(`dsh-cite-verify`, `dsh-claim-verify`, `dsh-doc-anchor`, `dsh-statcheck`, `dsh-retraction-watch`, `dsh-repro-audit`, `dsh-sr-ledger`, `dsh-meta-analysis`, `dsh-manuscript-check`, `dsh-dataset-card`, `dsh-dmp` 등)의 기반 계층입니다. 전체 카탈로그는 [docs/family.md](docs/family.md)를 참고하세요.

## 개발 및 라이선스

```bash
pnpm install
pnpm test
pnpm build
```

[Apache-2.0 라이선스](LICENSE)에 따라 배포됩니다. 커뮤니티 플러그인이며 DeepSeek과 무관합니다.
