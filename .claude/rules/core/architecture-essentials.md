# 아키텍처 핵심 규칙

## 프론트엔드 — Lightweight FSD 4-레이어

의존성: App → Features → Entities → Shared (상위→하위만)

| 규칙 | 설명 |
|------|------|
| 단방향 의존성 | 상위 레이어 → 하위 레이어만 import |
| 슬라이스 독립성 | 같은 레이어 내 슬라이스 간 import 금지 |
| Public API | 모든 슬라이스는 `index.ts`를 통해서만 외부 노출 |

```
src/
├── app/         # Routes, layouts, providers
├── features/    # User features (card-transactions, bank-accounts, etc.)
├── entities/    # Domain models + shared domain logic
└── shared/      # UI kit (shadcn), API client, utils, config
```

슬라이스 세그먼트: `ui/`, `api/`, `model/`, `lib/`, `index.ts`

## 서버 로직 — Route Handlers

| 패턴 | 위치 | 사용 조건 |
|------|------|-----------|
| Route Handlers | `app/api/**/route.ts` | Codef API 프록시, 데이터 조회 |
| Server Components | `app/**/page.tsx` | 초기 데이터 렌더링 |

## 네이밍

| 대상 | 규칙 | 예시 |
|------|------|------|
| 파일명 | `kebab-case` | `card-transaction.ts` |
| 컴포넌트 | `PascalCase` | `CardTransaction` |
| 함수/변수 | `camelCase` | `getCardTransactions` |
| 상수 | `UPPER_SNAKE_CASE` | `CODEF_BASE_URL` |
| 불리언 | `is/has/can/should` 접두사 | `isLoading` |
| FSD 슬라이스 | `kebab-case` | `card-transactions` |

## 핵심 원칙

- **재사용 우선**: Shared → 기존 슬라이스 → 신규 생성 순서
- **파일 300줄 이하** 유지. 초과 시 책임 기준 분리
- **`any` 금지**, `unknown`으로 받고 좁히기
- **디자인 토큰** 사용, 임의값(arbitrary value) 금지
- **에러**: API 호출 레이어에서 catch, 사용자 친화적 메시지로 변환
- **보안**: 시크릿 커밋 금지, Codef API 키는 서버사이드만

> 상세 규칙은 `.claude/references/architecture.md` 참조
