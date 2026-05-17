# Be Rich

개인 금융 데이터 통합 조회 대시보드.

카드, 계좌, 증권, 보험 데이터를 Codef API를 통해 한 곳에서 조회합니다.

## Tech Stack

- Next.js 16 (App Router) + React 19
- Tailwind CSS v4 + shadcn/ui
- Codef API (금융 데이터 조회)
- Vercel (배포)

## Getting Started

```bash
npm install
cp .env.example .env.local  # Codef API 키 설정
npm run dev
```

## Structure

```
src/
├── app/         # Routes, layouts
├── features/    # User features (card, account, security, insurance)
├── entities/    # Domain models
└── shared/      # UI kit, API client, utils
```
