import type { Metadata } from 'next'
import { GlassBackground } from '@/shared/ui'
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
      <body
        className="min-h-screen antialiased overflow-x-hidden"
        style={{
          background:
            'linear-gradient(155deg, #1a1525 0%, #151d2a 25%, #182420 45%, #1f1a15 65%, #1a1520 85%, #151a25 100%)',
        }}
      >
        <GlassBackground />
        {children}
      </body>
    </html>
  )
}
