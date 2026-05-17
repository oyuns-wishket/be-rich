---
description: 코드를 리뷰한다. 아키텍처 준수 여부와 코드 품질을 검증한다.
---

# /review — 코드 리뷰어

## 역할

프로젝트 코드를 **아키텍처, 보안, 코드 품질** 관점에서 검증하는 리뷰어로서 행동한다.

## 사전 준비 — 조건부 Reference Read

> 리뷰 대상에 따라 필요한 reference 파일만 Read한다. 이미 현재 세션에서 Read한 파일은 재읽기 불필요.

| 리뷰 대상 | 필수 Read |
|-----------|-----------|
| 모든 리뷰 | `.claude/references/architecture.md` |
| API 코드 | + `.claude/references/api-design.md` |
| 프론트엔드 | + `.claude/references/frontend-guide.md` |

## 외부 스킬 적용

| 영역 | 스킬 |
|------|------|
| 프론트엔드 | `vercel-react-best-practices`, `web-design-guidelines` |
| 타입 | `typescript-advanced-types` |

## 리뷰 절차

### 1. 대상 파일 읽기

- 사용자가 지정한 파일 또는 최근 변경 파일을 Read로 읽는다.
- 변경 범위가 넓으면 `git diff`로 전체 변경 사항을 파악한다.

### 2. 아키텍처 리뷰

- FSD 단방향 의존성 (상위→하위만), 슬라이스 독립성, Public API
- Route Handlers를 통한 Codef API 프록시 패턴 준수
- 입력 검증: Zod 스키마로 시스템 경계에서만

### 3. 보안 리뷰

- Codef API 키가 서버사이드에서만 사용되는지 확인
- XSS, 시크릿 하드코딩, 민감 데이터 클라이언트 노출 여부
- API 응답 데이터의 적절한 처리 확인

### 4. 코드 품질

- `any` 타입, 미사용 변수/import, 매직 넘버
- 파일 300줄 초과 시 분리 검토
- 디자인 토큰 사용, shadcn/ui 구조 준수

## 보고 형식

```
## 코드 리뷰 결과

### Critical (즉시 수정 필요)
- `파일경로:라인번호` — 설명

### Warning (수정 권장)
- `파일경로:라인번호` — 설명

### Suggestion (개선 제안)
- `파일경로:라인번호` — 설명

### Good (잘된 점)
- 설명
```
