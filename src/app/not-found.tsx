import Link from 'next/link'

export default function NotFound() {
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
        <div
          className="text-5xl font-bold mb-4 tracking-[-2px]"
          style={{ color: 'rgba(255, 255, 255, 0.15)' }}
          aria-hidden="true"
        >
          404
        </div>

        <h1
          className="text-xl font-bold mb-2"
          style={{ color: 'rgba(255, 255, 255, 0.92)' }}
        >
          페이지를 찾을 수 없습니다
        </h1>

        <p
          className="text-[13px] mb-6"
          style={{ color: 'rgba(255, 255, 255, 0.4)' }}
        >
          요청하신 페이지가 존재하지 않거나 이동되었습니다.
        </p>

        <Link
          href="/"
          className="w-full py-2.5 rounded-[10px] text-[13px] font-semibold text-center transition-opacity hover:opacity-80"
          style={{
            background: 'linear-gradient(135deg, #6366f1, #818cf8)',
            color: 'rgba(255, 255, 255, 0.92)',
          }}
        >
          홈으로 돌아가기
        </Link>
      </div>
    </div>
  )
}
