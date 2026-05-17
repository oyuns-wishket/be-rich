# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 프로젝트 개요

개인 금융 데이터 통합 조회 대시보드. Codef API를 통해 카드, 계좌, 증권, 보험 데이터를 조회한다.

| 영역 | 기술 |
|------|------|
| 프레임워크 | Next.js 16 (App Router), React 19, Turbopack |
| 백엔드 | Route Handlers (Codef API 프록시) |
| 스타일링 | Tailwind CSS v4 + shadcn/ui |
| 상태관리 | Zustand (클라이언트) |
| 유효성 검증 | Zod (API 응답 파싱) |
| 테스트 | Vitest (단위) |
| 배포 | Vercel (무료) |
| 데이터 소스 | Codef API (무료 티어) |

## 자주 쓰는 명령어

```bash
npm run dev          # 개발 서버 (Turbopack)
npm run build        # 프로덕션 빌드
npm run lint:fix     # lint 자동 수정
npm run test         # vitest 전체 테스트
```

작업 완료 후 반드시 `npm run build` 통과 + `npm run lint:fix` 에러 없음 확인.

## 아키텍처 — Lightweight FSD 4-레이어

```
src/
├── app/         # App — 라우팅, 레이아웃, 프로바이더
├── features/    # Features — 사용자 기능 (카드 조회, 계좌 조회 등)
├── entities/    # Entities — 도메인 모델 (Card, Account, Security, Insurance)
└── shared/      # Shared — UI Kit, Codef API Client, Utils
```

**핵심 규칙:**
- **단방향 의존성**: App → Features → Entities → Shared (상위→하위만)
- **같은 레이어 간 import 금지**
- **Public API**: 모든 슬라이스는 `index.ts`를 통해서만 외부 노출

슬라이스 세그먼트: `ui/`, `api/`, `model/` (types, hooks, store), `lib/`, `index.ts`

## 서버 로직

| 패턴 | 위치 | 역할 |
|------|------|------|
| Route Handlers | `app/api/codef/**/route.ts` | Codef API 프록시 (API key 은닉) |
| Server Components | 각 page.tsx | 초기 렌더링 |

Codef API 호출은 반드시 서버사이드에서만. 클라이언트에 API key 노출 금지.

## 도메인

| 도메인 | 설명 | Codef 서비스 |
|--------|------|-------------|
| cards | 카드 사용내역, 청구금액 | 카드 |
| accounts | 은행 계좌 잔액, 거래내역 | 은행 |
| securities | 증권 잔고, 수익률 | 증권 |
| insurance | 보험 계약, 납입 현황 | 보험 |

## 저장소 구조

```
├── .claude/
│   ├── rules/core/          # 매 세션 자동 로드 핵심 규칙
│   ├── references/          # 상세 레퍼런스 (필요 시 Read)
│   ├── skills/              # 슬래시 커맨드
│   ├── agents/              # 에이전트 정의
│   └── plans/               # 구현 계획서
├── .agents/skills/          # 외부 스킬 (shadcn, next.js, vitest 등)
├── src/                     # 소스 코드 (FSD 구조)
└── docs/                    # 문서
```

## 참조 문서

| 작업 유형 | 자동 적용 (rules/) | 추가 참조 (.claude/references/) |
|-----------|-------------------|-------------------|
| 모든 코드 작성 | architecture-essentials | — |
| 프론트엔드 | architecture-essentials | `frontend-guide.md` |
| 테스트 작성 | — | `testing-guide.md` |

## 커스텀 슬래시 커맨드

| 명령어 | 역할 |
|--------|------|
| `/develop` | 기능 구현 |
| `/review` | 코드 리뷰 |
| `/test` | 테스트 작성 |
| `/git-commit-create` | 컨벤션에 맞는 커밋 생성 |
| `/debug` | 디버깅 |

## Communication

- 사용자와의 대화는 항상 **한국어**로. 코드 주석은 영어 허용.
