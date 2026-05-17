import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Be Rich - 내 자산 한눈에',
  description: '카드, 계좌, 증권, 보험 통합 조회 대시보드',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="ko">
      <body className="min-h-screen bg-background antialiased">
        {children}
      </body>
    </html>
  )
}
