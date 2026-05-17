# Be Rich — 개인 금융 통합 대시보드 설계

## 개요

한국 금융 데이터를 Codef API로 실시간 조회하는 개인 자산 관리 웹앱. 카드, 은행 계좌, 증권, 보험 데이터를 한 화면에서 조회하고, 거래내역에 태그를 붙여 분류·분석한다.

## 기술 스택

| 영역 | 기술 |
|------|------|
| 프레임워크 | Next.js 16 (App Router), React 19, Turbopack |
| 스타일링 | Tailwind CSS v4 + shadcn/ui (커스텀 글라스 테마) |
| 상태관리 | Zustand |
| 유효성 검증 | Zod |
| 데이터 소스 | Codef API (무료 티어, Route Handler 프록시) |
| 테스트 | Vitest |
| 배포 | Vercel (무료) |
| 데이터 저장 | localStorage (MVP — 태그, 사용자 설정) |

## 아키텍처 — Lightweight FSD 4-레이어

```
src/
├── app/              # 라우팅, 레이아웃, 글로벌 프로바이더
│   ├── layout.tsx    # 루트 레이아웃 (글라스 배경)
│   ├── page.tsx      # 대시보드 메인
│   ├── login/        # 로그인
│   ├── connect/      # 금융기관 연결
│   └── api/codef/    # Route Handlers (Codef 프록시)
├── features/         # 사용자 기능 단위
│   ├── dashboard/    # 대시보드 위젯 조합
│   ├── transactions/ # 거래내역 조회·필터·태깅
│   ├── connect/      # 금융기관 연결 플로우
│   └── auth/         # 인증 (MVP: 단순 PIN/패스코드)
├── entities/         # 도메인 모델
│   ├── card/         # 카드
│   ├── account/      # 은행 계좌
│   ├── security/     # 증권
│   └── insurance/    # 보험
└── shared/           # 공용
    ├── ui/           # 글라스 디자인 시스템 컴포넌트
    ├── api/          # Codef API 클라이언트
    ├── lib/          # 유틸리티 (format, date 등)
    └── config/       # 환경변수, 상수
```

## 사용자 플로우

```
앱 진입 → 로그인 (PIN) → 금융기관 연결 → 대시보드
                              ↓
                    연결 완료 시 자동 조회
                              ↓
              대시보드 (자산 총액 + 거래내역)
                              ↓
                거래 선택 · 태그 지정 · 분류 확인
```

---

## 디자인 시스템 — iOS 글라스모피즘

### 확정된 디자인 (glass-v9-center-dark)

**레퍼런스**: `.superpowers/brainstorm/20717-1779000318/content/glass-v9-center-dark.html`

### 배경 구조

2개 레이어로 구성:

1. **Base Layer** — 파스텔 그라데이션
   ```
   linear-gradient(155deg, #e8e0f0 0%, #c8dced 25%, #d5e8df 45%, #e8dfd0 65%, #e0d0e0 85%, #d0dce8 100%)
   ```

2. **Dark Overlay** — 대각선 방향(135deg) 진한 회색 중심, 양쪽 투명
   ```
   linear-gradient(135deg,
     transparent 0% → 12%,
     rgba(80,75,95) 0.25~0.78 opacity → 가운데,
     transparent 88% → 100%
   )
   ```

3. **Mesh Blobs** — 5개 파스텔 색상 원형 블롭 (blur 60~70px), z-index: -1

### 글라스 토큰 (3단계)

| 토큰 | 용도 | background | blur | saturate | border-radius |
|------|------|-----------|------|----------|---------------|
| `glass` | 히어로, 테이블 등 주요 패널 | `rgba(255,255,255,0.08)` | 40px | 180% | 18px |
| `glass-sm` | 요약 카드, 칩 | `rgba(255,255,255,0.06)` | 30px | 170% | 14px |
| `glass-seg` | 세그먼트 컨트롤 | `rgba(255,255,255,0.05)` | 25px | 160% | 12px |

공통: `border: 0.5px solid rgba(255,255,255, 0.10~0.15)`, `inset 0 0.5px 0 rgba(255,255,255, 0.08~0.18)` 상단 하이라이트

### 텍스트 컬러

| 토큰 | 값 | 용도 |
|------|-----|------|
| `txt-primary` | `rgba(255,255,255,0.92)` | 제목, 금액, 이름 |
| `txt-secondary` | `rgba(255,255,255,0.4)` | 날짜, 라벨, 보조 텍스트 |
| `txt-negative` | `#fca5a5` | 지출 금액 |
| `txt-positive` | `#6ee7b7` | 수입 금액 |

### 태그 컬러

| 태그 | 컬러 |
|------|-------|
| 식비 | `#fdba74` |
| 교통 | `#93c5fd` |
| 구독 | `#c4b5fd` |
| 소득 | `#6ee7b7` |
| 쇼핑 | `#f9a8d4` |
| 보험 | `#d1d5db` |

태그 배경: `rgba(255,255,255,0.06)`, border: `0.5px solid rgba(255,255,255,0.06)`

### 도메인 컬러 (요약 카드 dot)

| 도메인 | 컬러 |
|--------|-------|
| 은행 | `#60a5fa` |
| 증권 | `#a78bfa` |
| 보험 | `#fbbf24` |
| 카드 | `#f87171` |

### 인터랙션

- **Hover (카드)**: `background: rgba(255,255,255,0.1)`, `translateY(-2px)`, `box-shadow` 강화
- **Hover (테이블 행)**: `background: rgba(255,255,255,0.03)`
- **Active 세그먼트**: `background: rgba(255,255,255,0.1)`, 텍스트 0.92 opacity, font-weight 600
- **체크박스 ON**: `linear-gradient(135deg, #6366f1, #818cf8)`, glow shadow
- **전환**: 0.15~0.25s ease

### 타이포그래피

SF Pro (system font stack): `-apple-system, BlinkMacSystemFont, 'SF Pro Display', 'SF Pro Text', sans-serif`

| 요소 | size | weight | letter-spacing |
|------|------|--------|----------------|
| 페이지 타이틀 | 22px | 700 | — |
| 히어로 금액 | 36px | 700 | -1.5px |
| 요약 카드 값 | 16px | 700 | -0.3px |
| 거래명 | 14px | 600 | — |
| 거래 금액 | 14px | 700 | -0.2px |
| 라벨/날짜 | 11~13px | 500 | — |
| 태그 | 11px | 600 | — |

---

## Phase 구성

### Phase 1: 디자인 시스템 & 공통 UI

위 디자인 토큰을 Tailwind CSS + React 컴포넌트로 구현.

**범위:**
- `globals.css` — CSS 커스텀 프로퍼티 (배경, 글라스 토큰, 텍스트 컬러)
- `GlassBackground` — body 배경 + dark overlay + mesh blobs
- `GlassCard` — glass 3단계 variant (default, sm, seg)
- `GlassCheckbox` — 체크박스 (on/off 상태)
- `SegmentedControl` — 탭 전환
- `TransactionRow` — 거래내역 행
- `SummaryCard` — 요약 카드 (도메인별)
- `Tag` — 카테고리 태그
- `AmountText` — 금액 표시 (positive/negative 색상 자동 적용)
- `AppShell` — 전체 레이아웃 셸 (단일 컬럼, max-width 920px, container + page header). 사이드바 없음 — MVP는 단일 페이지 대시보드

**포함하지 않는 것:**
- API 연동, 데이터 fetching
- 인증, 라우팅
- 실제 비즈니스 로직

### Phase 2: 인증 & 사용자 관리

**범위:**
- 단순 PIN 기반 로그인 (MVP — OAuth나 복잡한 인증 불필요)
- PIN은 localStorage에 해시 저장
- 보호된 라우트 미들웨어
- 로그인/로그아웃 UI

### Phase 3: Codef 연동 & 계정 등록

**범위:**
- 커넥티드 아이디 생성 API (Route Handler)
- 금융기관 선택 → ID/PW 입력 → 스크래핑 요청 UI
- 스크래핑 진행률 표시 (polling)
- 연결된 계정 목록 관리 (추가/삭제)
- 연결 정보는 localStorage 저장 (connectedId만, 인증정보 저장 안 함)

### Phase 4: 데이터 조회 — 은행 & 카드

**범위:**
- 은행 잔액 조회 Route Handler
- 카드 사용내역 조회 Route Handler
- 거래내역 테이블 (Phase 1 컴포넌트 조합)
- 탭 필터링 (전체/은행/카드/증권/보험)
- 체크박스 선택 + 선택 합계

### Phase 5: 데이터 조회 — 증권 & 보험

**범위:**
- 증권 잔고/수익률 조회 Route Handler
- 보험 계약/납입현황 조회 Route Handler
- 히어로 카드 전 도메인 합산 자산 총액
- 4개 요약 카드 실데이터 연결

### Phase 6: 태깅 & 분류

**범위:**
- 기본 태그 세트 (식비, 교통, 구독, 소득, 쇼핑, 보험) + 커스텀 태그 생성
- 거래별 태그 지정/수정 UI
- 카테고리별 소계 칩
- 태그 데이터 localStorage 저장 (거래 ID → 태그 매핑)

### Phase 7: 마이 월렛 대시보드

**범위:**
- 요약 카드 4종 실데이터
- 기간 필터 (이번달/지난달/직접 설정)
- 카테고리별 지출 현황 차트 (간단한 bar or donut)
- 위젯 배치 커스터마이징 (드래그 재배열)

### Phase 8: 마무리 & 배포

**범위:**
- 에러/로딩 상태 통일 (Suspense + Error Boundary)
- 반응형 레이아웃 (모바일/태블릿)
- Vercel 배포 설정 + 환경변수
- 최종 QA

---

## 미결정 사항

- **DB 마이그레이션**: MVP는 localStorage. 사용자 수 증가 시 Vercel Postgres로 전환 가능
- **인증 강화**: MVP PIN → 추후 NextAuth 또는 소셜 로그인
- **Codef 무료 제한**: 일일 호출 수 제한 있을 수 있음, 캐싱 전략 필요 시 Phase 4에서 결정
