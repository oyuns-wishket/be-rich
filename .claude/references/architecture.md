# 아키텍처 & 코드 컨벤션

## 시스템 전체 구조

```
┌─────────────────────────────────────────────┐      ┌──────────────────┐
│  Next.js 16 (개인 금융 대시보드)               │ ───→ │  Codef API       │
│                                              │      │  (금융결제원)      │
│  ┌─────────────┐  ┌───────────────────────┐  │      └──────────────────┘
│  │ 프론트엔드    │  │ 서버 로직              │  │        API 프록시 처리
│  │ FSD 4-레이어  │  │ Route Handlers        │  │
│  │ App Router   │  │ Server Components     │  │
│  └─────────────┘  └───────────────────────┘  │
└─────────────────────────────────────────────┘
```

---

## 프론트엔드 -- Feature-Sliced Design (FSD) 4-레이어

### 레이어 정의

```
┌───────────────────────────────────────────────────────────────┐
│  App       │ 앱 초기화, 프로바이더, 전역 레이아웃, 라우팅      │
├────────────┼──────────────────────────────────────────────────┤
│  Features  │ 사용자 기능 (카드 거래, 계좌 조회, 자산 요약 등)   │
├────────────┼──────────────────────────────────────────────────┤
│  Entities  │ 금융 도메인 모델 (카드, 계좌, 거래 타입 등)        │
├────────────┼──────────────────────────────────────────────────┤
│  Shared    │ 공통 라이브러리 (UI Kit, API Client, Utils, 토큰) │
└────────────┴──────────────────────────────────────────────────┘
              ↑ 의존성 방향: 상위 레이어 → 하위 레이어만 허용
```

### 핵심 규칙 3가지

1. **단방향 의존성**: 상위 레이어는 하위 레이어만 import 가능
2. **슬라이스 독립성**: 같은 레이어 내 슬라이스 간 import 금지
3. **Public API**: 모든 슬라이스는 `index.ts`를 통해서만 외부에 노출

### Import 규칙

```
허용:
  Features → Entities, Shared
  Entities → Shared
  Shared   → 외부 라이브러리만

금지:
  같은 레이어 간 import (슬라이스 독립성 위반)
  하위 → 상위 import (의존성 역전)
  index.ts를 거치지 않는 내부 파일 직접 import (Public API 위반)
```

### 슬라이스 세그먼트 구조

```
slice-name/
├── ui/             # React 컴포넌트
├── api/            # API 호출 함수
├── model/          # 상태, 로직, 타입 (types.ts, hooks, store)
├── lib/            # 슬라이스 전용 유틸리티
└── index.ts        # Public API -- 외부 노출 항목만 export
```

### Public API 패턴

```typescript
// features/card-transactions/index.ts
export { CardTransactionList } from './ui/CardTransactionList';
export { useCardTransactions } from './model/useCardTransactions';
export type { CardTransaction } from './model/types';
// 내부 구현 파일은 절대 export하지 않는다
```

---

## 서버 로직 -- Next.js Route Handlers

Codef API 호출은 항상 Route Handlers를 통해 프록시한다. API 키가 서버사이드에서만 사용되도록 보장.

### Route Handlers

| 위치 | 역할 |
|------|------|
| `app/api/**/route.ts` | Codef API 프록시, 데이터 집계, 포맷 변환 |

- 환경변수에서 Codef API 키 로드 (서버사이드 전용)
- Zod로 요청 파라미터 검증
- Codef API 응답을 UI에 맞는 형태로 변환 후 반환
- 에러 응답을 사용자 친화적 메시지로 변환

### 데이터 흐름

- **읽기**: Server Component/Client Component → Route Handler → Codef API → 결과 반환
- **초기 렌더링**: Server Component에서 직접 fetch → 클라이언트에 props 전달
- 인증 컨텍스트 불필요 (개인 앱, 단일 사용자)

---

## 재사용 우선 원칙

코드 작성/수정 시 **기존 것을 먼저 확인하고 최대한 재사용**한다.

### 확인 순서

1. **Shared 레이어** -- 공통 UI Kit, 유틸, 훅이 이미 있는지 탐색
2. **같은 레이어 내 유사 슬라이스** -- 비슷한 패턴이 이미 구현되어 있는지 확인
3. **라이브러리/프레임워크 제공 기능** -- shadcn/ui, Next.js 내장 기능 등
4. **신규 생성** -- 위 1~3에 해당하는 것이 없을 때만

### 준수 사항

- 같은 역할의 코드를 슬라이스마다 중복 생성하지 않는다
- 2개 이상 슬라이스에서 사용되는 코드는 하위 레이어(Shared 또는 Entities)로 내린다
- 기존 아키텍처 패턴, 폴더 구조, 네이밍을 따라 일관성을 유지한다
- UI는 디자인 토큰(CSS 변수)을 사용하고 임의값(arbitrary value)을 사용하지 않는다

---

## 코드 컨벤션

### 네이밍 규칙

| 대상 | 규칙 | 예시 |
|------|------|------|
| 파일명 | `kebab-case` | `card-transaction.ts`, `bank-account-card.tsx` |
| React 컴포넌트 | `PascalCase` | `CardTransaction`, `BankAccountCard` |
| 함수/변수 | `camelCase` | `getCardTransactions`, `isLoading` |
| 상수 | `UPPER_SNAKE_CASE` | `CODEF_BASE_URL`, `MAX_RETRY_COUNT` |
| 타입/인터페이스 | `PascalCase` | `CardTransaction`, `BankAccount` |
| 불리언 | `is/has/can/should` 접두사 | `isLoading`, `hasError` |
| FSD 슬라이스 | `kebab-case` | `card-transactions`, `bank-accounts` |

### 파일 구조 규칙

- FSD 슬라이스 내: 세그먼트별 폴더(`ui/`, `api/`, `model/`, `lib/`) + `index.ts`
- 파일당 주요 export 하나. 파일명은 export명과 일치
- 파일은 **300줄 이하** 유지. 초과 시 책임 기준으로 분리
- Barrel 파일(`index.ts`)은 슬라이스의 Public API에서만 사용

### TypeScript 규칙

- `strict: true`, `noUncheckedIndexedAccess: true` 필수
- public 함수와 export 컴포넌트에 명시적 반환 타입 선호
- 객체 형태는 `interface`, 유니온/교차/매핑 타입은 `type` 사용
- `any` 금지. `unknown`으로 받고 좁히거나 적절한 타입 정의
- 타입 단언(`as Foo`)은 I/O 경계에서만 허용

### React 컴포넌트 규칙

- 함수형 컴포넌트만 사용. 클래스 컴포넌트 금지
- props는 컴포넌트 바로 위에 명시적 `interface`로 정의
- state는 필요한 가장 하위 컴포넌트에서 관리. 섣부른 끌어올리기 금지
- 렌더링과 데이터 페칭을 동시에 하면 컨테이너/표시 컴포넌트로 분리

### Import 규칙

- FSD 레이어 간 import 규칙 필수 준수
- 슬라이스 외부에서는 반드시 `index.ts`(Public API)를 통해 import
- 깊은 상대 경로 대신 절대/alias import (`@/shared/ui`, `@/features/card-transactions`)
- 순서: 외부 라이브러리 → 하위 레이어(Shared → Entities → Features) → 로컬 파일
- 인라인 매직 넘버/문자열 금지. 네이밍된 상수로 선언

---

## 에러 처리

- **의미 있게 처리할 수 있는 레이어**에서 에러를 catch. 더 깊지도 더 높지도 않게
- 에러를 조용히 삼키지 않음 (`catch (e) {}`). 최소한 컨텍스트와 함께 로깅
- Codef API 에러(원시 에러 코드)가 UI 레이어로 새어나오지 않도록 Route Handler에서 도메인 에러로 변환
- **예상 에러**(API 타임아웃, 인증 만료)와 **예상치 못한 에러**(크래시, 네트워크 장애)를 구분
- 프론트엔드: `error.tsx`로 Error Boundary 설정. 예상 에러는 UI에 안내 메시지 표시
- Route Handler: Codef 에러 코드를 적절한 HTTP 응답으로 매핑. 예상치 못한 에러는 로깅 후 500 반환

---

## 보안

- 소스 코드나 커밋된 `.env` 파일에 Codef API 키, 자격증명 절대 포함 금지
- Codef API 키는 서버사이드 환경변수로만 사용 (`NEXT_PUBLIC_` 접두사 절대 금지)
- 사용 전 모든 사용자 입력 검증 및 sanitize
- 파라미터화된 쿼리 사용. 사용자 입력을 API 경로에 직접 보간 금지

---

## 코드 정확성

- `TODO`, `FIXME`, `HACK` 주석 금지. 지금 바로 수정하거나 이슈 등록
- 증상만 패치하는 우회책 금지. 실제 원인을 파악하고 수정
- 암묵적보다 명시적 선호. 코드만 읽으면 동작을 파악할 수 있어야 함
- 미사용 변수, import, 데드 코드 금지. 완전히 삭제
