import { GlassBackground } from '@/shared/ui'
import { LoginForm } from '@/features/auth'

export default function LoginPage() {
  return (
    <>
      <GlassBackground />
      <main className="min-h-screen flex items-center justify-center px-6 relative z-1">
        <div className="flex flex-col items-center gap-8 w-full">
          <div className="text-center">
            <h1 className="text-[28px] font-bold text-[var(--color-txt-primary)] tracking-[-0.5px]">
              Be Rich
            </h1>
            <p className="text-[13px] text-[var(--color-txt-secondary)] mt-1">
              내 자산 한눈에
            </p>
          </div>
          <LoginForm />
        </div>
      </main>
    </>
  )
}
