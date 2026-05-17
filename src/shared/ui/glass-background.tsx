'use client'

export function GlassBackground() {
  return (
    <>
      <div
        className="fixed inset-0 z-0 pointer-events-none"
        style={{
          background: `linear-gradient(
            135deg,
            transparent 0%,
            transparent 12%,
            rgba(80, 75, 95, 0.25) 20%,
            rgba(80, 75, 95, 0.55) 28%,
            rgba(80, 75, 95, 0.72) 36%,
            rgba(80, 75, 95, 0.78) 45%,
            rgba(80, 75, 95, 0.78) 55%,
            rgba(80, 75, 95, 0.72) 64%,
            rgba(80, 75, 95, 0.55) 72%,
            rgba(80, 75, 95, 0.25) 80%,
            transparent 88%,
            transparent 100%
          )`,
        }}
      />
      <div className="fixed inset-0 pointer-events-none -z-1">
        <div className="absolute rounded-full" style={{ top: '-20px', left: '20px', width: '280px', height: '280px', background: 'var(--color-blob-1)', filter: 'blur(70px)' }} />
        <div className="absolute rounded-full" style={{ top: '180px', right: '0px', width: '300px', height: '300px', background: 'var(--color-blob-2)', filter: 'blur(70px)' }} />
        <div className="absolute rounded-full" style={{ bottom: '180px', left: '0px', width: '220px', height: '220px', background: 'var(--color-blob-3)', filter: 'blur(60px)' }} />
        <div className="absolute rounded-full" style={{ bottom: '-20px', right: '40px', width: '240px', height: '240px', background: 'var(--color-blob-4)', filter: 'blur(60px)' }} />
        <div className="absolute rounded-full" style={{ top: '42%', left: '10%', width: '260px', height: '260px', background: 'var(--color-blob-5)', filter: 'blur(70px)' }} />
      </div>
    </>
  )
}
