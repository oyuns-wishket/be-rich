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
            'linear-gradient(155deg, #e8e0f0 0%, #c8dced 25%, #d5e8df 45%, #e8dfd0 65%, #e0d0e0 85%, #d0dce8 100%)',
        }}
      >
        <GlassBackground />
        {children}
      </body>
    </html>
  )
}
