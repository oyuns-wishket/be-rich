# 프론트엔드 가이드

## Next.js 16 App Router

### 기본 규칙

- **App Router** 사용. Pages Router 금지
- Turbopack 개발 서버 사용 (`next dev --turbopack`)
- `app/` 디렉토리 기반 파일 시스템 라우팅
- 기본은 **Server Component**. `'use client'`는 필요할 때만 추가

### 라우팅 파일 규칙

| 파일 | 역할 |
|------|------|
| `page.tsx` | 페이지 컴포넌트 (라우트 진입점) |
| `layout.tsx` | 레이아웃 (중첩 가능, 리렌더링 없이 유지) |
| `loading.tsx` | 로딩 UI (자동 Suspense 경계) |
| `error.tsx` | 에러 UI (자동 Error Boundary) |
| `not-found.tsx` | 404 페이지 |
| `template.tsx` | 레이아웃과 유사하나 네비게이션마다 재생성 |

- 동적 라우트: `[param]`, catch-all: `[...slug]`, optional catch-all: `[[...slug]]`

### 서버 vs 클라이언트 컴포넌트

| 기준 | Server Component | Client Component |
|------|-----------------|-----------------|
| 데이터 페칭 | **직접 async/await** | props로 수신 |
| 이벤트 핸들러 (onClick 등) | 불가 | **필수** |
| useState / useEffect | 불가 | **필수** |
| 브라우저 API (window, localStorage) | 불가 | **필수** |
| 민감한 데이터 접근 | **가능** (서버에서만 실행) | 불가 |

- 서버 컴포넌트에서 데이터를 페칭하고, 클라이언트 컴포넌트에 props로 전달
- `'use client'` 경계는 가능한 트리 하위(leaf)에 배치

### Server Actions

- `'use server'` 지시자로 선언
- 폼 처리: Server Actions + Zod 스키마 검증
- `useActionState` 훅으로 폼 상태/에러 관리
- 직접 리다이렉트 가능 (`redirect()`)
- `revalidatePath()` / `revalidateTag()`로 캐시 무효화

### 미들웨어

- `middleware.ts`는 프로젝트 루트(`src/` 사용 시 `src/middleware.ts`)에 위치
- 용도: 리다이렉트, 헤더 조작
- 무거운 로직 금지. 모든 요청에 실행됨
- `matcher` 설정으로 실행 경로 제한

### 환경 변수

- 서버 전용: `NEXT_PUBLIC_` 접두사 없음 (클라이언트에서 접근 불가)
- 클라이언트 노출: `NEXT_PUBLIC_` 접두사 필수
- `.env` 파일 커밋 금지. `.env.example`만 커밋

### 빌드 최적화

- `next/image`: 이미지 최적화 필수 사용. `<img>` 태그 직접 사용 금지
- `next/link`: 클라이언트 네비게이션 (`<a>` 태그 대신 사용)
- 동적 import (`next/dynamic`): 무거운 클라이언트 컴포넌트 코드 스플리팅
- `next/font`: 폰트 최적화. 외부 CDN 폰트 로드 지양

---

## 디자인 시스템 & 공통 컴포넌트

### 컴포넌트 사용 우선순위

새 UI를 만들 때 반드시 아래 순서로 확인. 기존 것을 최대한 재사용한다:

| 순위 | 대상 | 위치 |
|------|------|------|
| 1 | shadcn/ui 기본 컴포넌트 | `components/ui/` |
| 2 | 프로젝트 공통 컴포넌트 | `shared/ui/` 또는 `components/common/` |
| 3 | 모듈 내 기존 컴포넌트 | 해당 FSD 슬라이스 내 |
| 4 | **신규 생성** | 위 1~3에 해당하는 것이 없을 때만 |

- 같은 역할의 컴포넌트를 모듈마다 중복 생성하지 않는다
- 2개 이상 모듈에서 사용되는 컴포넌트는 공통(Shared)으로 승격한다

### 디자인 토큰

프로젝트 전체에서 일관된 시각 언어를 유지하기 위해 디자인 토큰을 사용한다.

| 토큰 범주 | 정의 위치 | 예시 |
|-----------|-----------|------|
| 색상 | `@theme` -> CSS 변수 | `--color-primary`, `--color-destructive` |
| 간격 | `@theme` -> spacing | `p-4`, `gap-6` |
| 타이포그래피 | `@theme` -> fontSize | `text-sm`, `text-lg` |
| 테두리 반경 | `@theme` -> borderRadius | `rounded-md`, `rounded-lg` |

- 임의값(arbitrary value: `text-[13px]`, `bg-[#f0f0f0]`) 사용 금지. 토큰에 정의된 값만 사용
- 새로운 값이 필요하면 토큰에 먼저 등록 후 사용

### 공통 UI 패턴

반복되는 UI 패턴은 공통 컴포넌트로 재사용:

| 패턴 | 설명 | 재사용 대상 |
|------|------|------------|
| **데이터 테이블** | 정렬, 필터, 페이지네이션 포함 | 거래 내역, 계좌 목록 |
| **검색/필터 바** | 날짜 범위, 카테고리, 키워드 검색 | 거래 내역 필터링 |
| **금액 카드** | 잔액, 합계 등 금액 표시 | 대시보드 요약 |
| **확인 다이얼로그** | 중요한 동작 확인 | 데이터 갱신 등 |

---

## Tailwind CSS 4 + shadcn/ui

### Tailwind CSS 4 설정

- **CSS-first 설정**: `@theme` 블록으로 디자인 토큰 정의
- `tailwind.config.ts` 대신 CSS 파일에서 설정 관리
- 유틸리티 클래스 우선. 커스텀 CSS는 최후의 수단

### 클래스 작성 규칙

- 관련 유틸리티 그룹핑 순서: 레이아웃 -> 스페이싱 -> 타이포그래피 -> 색상 -> 효과
- 반복되는 클래스 조합은 `@apply`가 아닌 **컴포넌트**로 추출
- 매직 넘버 지양. 디자인 토큰 값 활용
- 다크 모드: `dark:` 접두사 사용, CSS 변수 기반 테마 전환

### 반응형

- **모바일 퍼스트** 접근: 기본 -> `sm:` -> `md:` -> `lg:` -> `xl:`
- 대시보드는 데스크톱 우선이지만, 모바일 기본 스타일 후 확장하는 패턴 유지
- 브레이크포인트 커스터마이징은 `@theme`에서 정의

### shadcn/ui 규칙

- **Radix UI** 기반 접근성 내장 컴포넌트 라이브러리
- 컴포넌트 추가: `npx shadcn@latest add <component>`
- 설치된 컴포넌트는 `components/ui/`에 위치 (소스 코드 직접 소유)
- 스타일 변경은 `className` prop으로 오버라이드
- 동작 변경이 필요하면 래퍼 컴포넌트 생성
- 원본 컴포넌트 직접 수정 시 업데이트 충돌 주의

### 접근성 (A11y)

- shadcn/ui의 내장 접근성(WAI-ARIA) 유지
- 커스텀 컴포넌트에도 적절한 ARIA 속성 추가
- 키보드 네비게이션 지원 필수 (Tab, Enter, Escape)
- 색상 대비 비율 WCAG 2.1 AA 기준 충족
- 폼 필드에 적절한 `<label>` 연결

---

## 상태 관리

### 상태 분류

| 분류 | 관리 방식 | 예시 |
|------|-----------|------|
| **서버 상태** | Server Components + 캐시 | 계좌 목록, 거래 내역 |
| **URL 상태** | `searchParams`, `useRouter` | 필터, 페이지네이션, 날짜 범위 |
| **폼 상태** | `useActionState`, 로컬 state | 입력값, 검증 에러 |
| **UI 상태** | 로컬 `useState` | 모달 열림, 드롭다운 토글 |
| **전역 클라이언트 상태** | Zustand | 테마, 사이드바, 토스트 알림 |

### 최소 전역 상태 원칙

- 전역 상태는 **최후의 수단**. 대부분은 서버 또는 로컬로 해결
- 전역 상태 후보 기준: 여러 무관한 컴포넌트가 공유해야 하는 클라이언트 전용 데이터
- URL로 표현할 수 있는 상태는 URL에 저장 (공유/북마크 가능)

### Zustand 스토어 규칙

- 도메인별로 슬라이스 분리 (예: `uiStore`)
- 각 슬라이스는 상태 + 액션을 함께 정의
- 스토어 파일: FSD Shared 레이어 `stores/` 또는 해당 슬라이스 `model/`에 위치
- 스토어에 서버 데이터 캐싱 금지. 서버 상태는 Server Components 담당
- 액션은 순수 함수 지향. 사이드 이펙트는 호출자에서 처리
- `subscribe`는 최소한. 선택자(`useStore(selector)`)로 리렌더 최적화
- devtools 미들웨어 개발 환경에서 활성화

### 상태 선택 가이드

1. 서버에서 온 데이터인가? -> **Server Component**에서 fetch
2. URL에 반영해야 하는가? -> **searchParams** 사용
3. 폼 입력인가? -> 로컬 state 또는 **useActionState**
4. 단일 컴포넌트 UI 상태인가? -> **useState**
5. 여러 컴포넌트가 공유하는 클라이언트 상태인가? -> **Zustand**
