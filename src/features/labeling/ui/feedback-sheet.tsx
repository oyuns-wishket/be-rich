'use client'

import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'

type FeedbackSheetProps = {
  visible: boolean
  loading: boolean
  onApply: () => void
  onDismiss: () => void
}

export function FeedbackSheet({ visible, loading, onApply, onDismiss }: FeedbackSheetProps) {
  const [mounted, setMounted] = useState(false)
  const [show, setShow] = useState(false)

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- SSR hydration detection
    setMounted(true)
  }, [])

  useEffect(() => {
    if (visible) {
       
      requestAnimationFrame(() => setShow(true))
    } else {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- animation trigger on visibility change
      setShow(false)
    }
  }, [visible])

  if (!mounted || !visible) return null

  return createPortal(
    <div
      className={`fixed inset-x-0 bottom-0 z-50 flex justify-center pb-8 transition-all duration-300 ease-out ${
        show ? 'translate-y-0 opacity-100' : 'translate-y-full opacity-0'
      }`}
    >
      <div className="rounded-[18px] bg-[rgba(255,255,255,0.1)] backdrop-blur-[60px] backdrop-saturate-[1.8] border-[0.5px] border-[rgba(255,255,255,0.2)] shadow-[inset_0_0.5px_0_rgba(255,255,255,0.25),0_8px_32px_rgba(0,0,0,0.3)] px-6 py-4 flex items-center gap-4">
        <span className="text-[13px] text-white">
          수정사항을 AI에 반영할까요?
        </span>
        <button
          type="button"
          onClick={onApply}
          disabled={loading}
          className="text-[13px] font-semibold px-4 py-2 rounded-[12px] bg-[rgba(255,255,255,0.18)] border-[0.5px] border-[rgba(255,255,255,0.3)] text-white hover:bg-[rgba(255,255,255,0.25)] transition-colors cursor-pointer disabled:opacity-50"
        >
          {loading ? '반영 중...' : 'AI 피드백 반영'}
        </button>
        <button
          type="button"
          onClick={onDismiss}
          className="text-[13px] text-[rgba(255,255,255,0.5)] hover:text-white transition-colors cursor-pointer"
        >
          닫기
        </button>
      </div>
    </div>,
    document.body,
  )
}
