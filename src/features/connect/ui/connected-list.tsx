'use client'

import { useState } from 'react'
import { GlassCard } from '@/shared/ui'
import { useConnectStore } from '../model/connect-store'

export function ConnectedList() {
  const { institutions, connectedId, removeInstitution, clearAll } = useConnectStore()
  const [deletingCode, setDeletingCode] = useState<string | null>(null)

  if (institutions.length === 0) {
    return (
      <GlassCard className="px-6 py-8 text-center">
        <p className="text-[14px] text-[var(--color-txt-secondary)]">
          연결된 금융기관이 없습니다
        </p>
        <p className="text-[12px] text-[var(--color-txt-secondary)] mt-1">
          위에서 금융기관을 선택하여 연결하세요
        </p>
      </GlassCard>
    )
  }

  const handleDisconnect = async (code: string, businessType: string) => {
    if (!connectedId) return
    setDeletingCode(code)
    try {
      const res = await fetch('/api/codef/disconnect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ connectedId, organization: code, businessType }),
      })
      if (res.ok) {
        removeInstitution(code)
        if (institutions.length <= 1) {
          clearAll()
        }
      }
    } finally {
      setDeletingCode(null)
    }
  }

  return (
    <div>
      <h3 className="text-[13px] font-semibold text-[var(--color-txt-secondary)] mb-2">
        연결된 기관 ({institutions.length})
      </h3>
      <div className="space-y-1.5">
        {institutions.map((inst) => (
          <GlassCard key={inst.code} variant="sm" className="flex items-center justify-between px-4 py-3">
            <div className="flex items-center gap-2">
              <div
                className="w-2 h-2 rounded-full"
                style={{
                  backgroundColor:
                    inst.businessType === 'BK' ? 'var(--color-domain-bank)' :
                    inst.businessType === 'CD' ? 'var(--color-domain-card)' :
                    inst.businessType === 'ST' ? 'var(--color-domain-securities)' :
                    'var(--color-domain-insurance)',
                }}
              />
              <span className="text-[13px] font-medium text-[var(--color-txt-primary)]">
                {inst.name}
              </span>
            </div>
            <button
              type="button"
              onClick={() => handleDisconnect(inst.code, inst.businessType)}
              disabled={deletingCode === inst.code}
              className="text-[11px] text-[var(--color-txt-secondary)] hover:text-[var(--color-txt-negative)] transition-colors disabled:opacity-50"
            >
              {deletingCode === inst.code ? '해제 중...' : '연결 해제'}
            </button>
          </GlassCard>
        ))}
      </div>
    </div>
  )
}
