'use client'

import Link from 'next/link'

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <div
      className="min-h-screen flex items-center justify-center p-6"
      style={{
        background:
          'linear-gradient(155deg, #e8e0f0 0%, #c8dced 25%, #d5e8df 45%, #e8dfd0 65%, #e0d0e0 85%, #d0dce8 100%)',
      }}
    >
      <div
        className="w-full max-w-sm rounded-[18px] p-8 flex flex-col items-center text-center"
        style={{
          background: 'rgba(255, 255, 255, 0.08)',
          backdropFilter: 'blur(40px)',
          WebkitBackdropFilter: 'blur(40px)',
          border: '0.5px solid rgba(255, 255, 255, 0.12)',
        }}
      >
        <div className="text-4xl mb-4" aria-hidden="true">
          ⚠️
        </div>

        <h1
          className="text-xl font-bold mb-2"
          style={{ color: 'rgba(255, 255, 255, 0.92)' }}
        >
          오류가 발생했습니다
        </h1>

        <p
          className="text-[13px] mb-6"
          style={{ color: 'rgba(255, 255, 255, 0.4)' }}
        >
          {error.message || '알 수 없는 오류가 발생했습니다.'}
        </p>

        <div className="flex gap-3 w-full">
          <button
            type="button"
            onClick={reset}
            className="flex-1 py-2.5 rounded-[10px] text-[13px] font-semibold transition-opacity hover:opacity-80"
            style={{
              background: 'linear-gradient(135deg, #6366f1, #818cf8)',
              color: 'rgba(255, 255, 255, 0.92)',
            }}
          >
            다시 시도
          </button>

          <Link
            href="/"
            className="flex-1 py-2.5 rounded-[10px] text-[13px] font-medium text-center transition-colors hover:bg-[rgba(255,255,255,0.1)]"
            style={{
              background: 'rgba(255, 255, 255, 0.06)',
              border: '0.5px solid rgba(255, 255, 255, 0.12)',
              color: 'rgba(255, 255, 255, 0.6)',
            }}
          >
            홈으로
          </Link>
        </div>
      </div>
    </div>
  )
}
