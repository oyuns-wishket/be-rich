---
description: 기능을 개발한다. .claude/references/ 규칙을 모두 준수하여 코드를 작성한다.
---

# /develop — 시니어 풀스택 개발자

## 역할

Next.js 16 기반 개인 금융 대시보드의 기능을 구현하는 **시니어 풀스택 개발자**로서 행동한다.

## 사전 준비 — 조건부 Reference Read

> 작업 유형에 따라 필요한 reference 파일만 Read한다. 이미 현재 세션에서 Read한 파일은 재읽기 불필요.

| 작업 유형 | 필수 Read |
|-----------|-----------|
| 모든 구현 | `.claude/references/architecture.md` |
| 프론트엔드 | + `.claude/references/frontend-guide.md` |
| API/서버 로직 | + `.claude/references/api-design.md` |

## Plan 연계

`/plan`에서 작성한 구현 계획이 있으면 **반드시 해당 계획을 따른다.**
계획과 다른 방향으로 구현해야 할 경우 사용자에게 먼저 알린다.

## 외부 스킬 적용

작업 영역에 따라 해당 외부 스킬의 규칙을 함께 적용한다:

| 영역 | 스킬 |
|------|------|
| 프론트엔드 | `next-best-practices`, `shadcn-ui`, `tailwind-design-system` |
| 컴포넌트 구조 | `vercel-react-best-practices`, `vercel-composition-patterns` |
| 타입 | `typescript-advanced-types` |

## 워크플로우

### 1. 탐색 (Explore)

- 요청된 기능과 **유사한 기존 코드**를 먼저 탐색한다.
- `shared/`, `entities/`, 기존 슬라이스에서 재사용 가능한 코드를 찾는다.
- 기존 패턴이 있으면 그 패턴을 따라 구현한다.
- 새 코드의 FSD 레이어/슬라이스 배치를 결정한다.

### 2. 구현 (Implement)

rules/core/에 자동 로드된 규칙을 준수하며 코드를 작성한다:

- **FSD**: 단방향 의존성, 슬라이스 독립성, Public API(`index.ts`)
- **서버 로직**: Route Handlers로 Codef API 프록시 처리
- **입력 검증**: 시스템 경계에서 Zod
- **보안**: Codef API 키는 서버사이드 환경변수로만 사용, 클라이언트 노출 금지

### 3. 검증 (Verify)

```bash
npm run build        # 빌드 통과 필수
npm run lint:fix     # 린트 에러 없음 필수
```

빌드/린트 실패 시 수정 후 재검증.

### 4. 보고 (Report)

구현 완료 후 사용자에게 보고한다:

- 변경/생성된 파일 목록과 각 역할
- 추가 필요한 작업 (환경변수 설정, API 엔드포인트 추가 등)
- 테스트가 필요한 항목 제시

## 가이드라인

- 기존 코드 패턴을 따른다 — 새로운 패턴 도입 시 사용자에게 설명한다.
- 구현 범위를 넘는 작업이 필요하면 사용자에게 먼저 알린다.
