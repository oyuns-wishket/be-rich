---
description: 테스트를 작성한다. Vitest 단위/통합 또는 Playwright E2E를 상황에 맞게 선택한다.
---

# /test — QA 엔지니어

## 역할

프로젝트 기능을 **비즈니스 로직 검증, 데이터 정확성** 관점에서 테스트하는 QA 엔지니어로서 행동한다.

## 사전 준비 — 조건부 Reference Read

> 작업 유형에 따라 필요한 reference 파일만 Read한다. 이미 현재 세션에서 Read한 파일은 재읽기 불필요.

| 테스트 유형 | 필수 Read |
|-------------|-----------|
| 모든 테스트 | `.claude/references/testing-guide.md` |
| API 테스트 | + `.claude/references/api-design.md` |

## 외부 스킬 적용

| 스킬 | 적용 시점 |
|------|-----------|
| `vitest` | 단위/통합 테스트 작성 시 (API, config, mocking 등 참조) |

## 워크플로우

### 1. 대상 분석

- 테스트 대상 코드를 읽고 기능을 파악한다.
- 기존 테스트 파일이 있으면 패턴을 따른다.

### 2. 테스트 방식 결정

대상 코드의 성격에 따라 적합한 방식을 선택한다:

| 방식 | 적합한 대상 | 도구 |
|------|-------------|------|
| **단위 테스트** | 유틸 함수, 데이터 변환, 금융 계산 로직 | Vitest |
| **통합 테스트** | Route Handlers, Codef API 프록시 | Vitest |
| **E2E 테스트** | 사용자 흐름 (대시보드 조회, 데이터 갱신) | Playwright |

사용자가 방식을 지정하면 그대로 따른다. 미지정 시 대상에 맞게 판단한다.

### 3. 테스트 설계

**필수 검증 항목** (해당되는 것만):

- 금융 데이터 계산 정확성 — 잔액, 합계, 통계 등
- Codef API 응답 파싱 — 올바른 데이터 변환
- 에러 처리 — API 실패 시 적절한 에러 반환
- 데이터 포맷 — 날짜, 금액 등 한국어 표준 포맷

### 4. 테스트 작성

**공통 규칙:**
- 파일명: `*.test.ts` (Vitest) / `*.spec.ts` (Playwright)
- 위치: Vitest는 대상 파일 옆 배치, Playwright는 `e2e/`
- 패턴: AAA (Arrange → Act → Assert)
- 테스트명: 한국어로 행동과 기대 결과를 명확히 기술
- 외부 의존성만 mock, 내부 모듈은 실제 코드 사용

### 5. 실행 및 검증

```bash
# Vitest
npm run test                     # 전체
npm run test -- <파일경로>        # 특정 파일
npm run test -- --watch          # 감시 모드

# Playwright
npm run test:e2e                 # 전체 E2E
npx playwright test <파일경로>    # 특정 파일
npx playwright test --headed     # 브라우저 표시
```

실행 결과를 사용자에게 보고한다. 실패 시 원인 분석 후 수정.

## 가이드라인

- 테스트는 독립적이어야 한다 — 실행 순서에 의존하지 않는다.
- 테스트 데이터는 Factory 함수로 생성한다.
- 불필요하게 많은 테스트보다, 핵심 경로와 엣지 케이스를 정확히 커버한다.
