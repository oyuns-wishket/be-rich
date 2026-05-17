export default function Loading() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4">
      <div className="flex items-center gap-2" aria-label="로딩 중">
        <span
          className="w-2 h-2 rounded-full animate-bounce"
          style={{
            background: 'rgba(255, 255, 255, 0.5)',
            animationDelay: '0ms',
            animationDuration: '900ms',
          }}
        />
        <span
          className="w-2 h-2 rounded-full animate-bounce"
          style={{
            background: 'rgba(255, 255, 255, 0.5)',
            animationDelay: '150ms',
            animationDuration: '900ms',
          }}
        />
        <span
          className="w-2 h-2 rounded-full animate-bounce"
          style={{
            background: 'rgba(255, 255, 255, 0.5)',
            animationDelay: '300ms',
            animationDuration: '900ms',
          }}
        />
      </div>

      <p className="text-[13px]" style={{ color: 'rgba(255, 255, 255, 0.4)' }}>
        로딩 중...
      </p>
    </div>
  )
}
