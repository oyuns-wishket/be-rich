'use client'

import { useState } from 'react'
import { GlassCard } from '@/shared/ui'
import type { Institution } from '@/shared/config/institutions'

type CredentialFormProps = {
  institution: Institution
  onSubmit: (id: string, password: string) => Promise<void>
  onCancel: () => void
  isLoading: boolean
  error: string | null
}

export function CredentialForm({ institution, onSubmit, onCancel, isLoading, error }: CredentialFormProps) {
  const [id, setId] = useState('')
  const [password, setPassword] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!id.trim() || !password.trim()) return
    await onSubmit(id.trim(), password)
  }

  return (
    <GlassCard className="px-6 py-8 w-full max-w-sm">
      <div className="flex items-center gap-2 mb-6">
        <div
          className="w-2.5 h-2.5 rounded-full"
          style={{
            backgroundColor:
              institution.businessType === 'BK' ? 'var(--color-domain-bank)' :
              institution.businessType === 'CD' ? 'var(--color-domain-card)' :
              institution.businessType === 'ST' ? 'var(--color-domain-securities)' :
              'var(--color-domain-insurance)',
          }}
        />
        <h3 className="text-[16px] font-bold text-[var(--color-txt-primary)]">
          {institution.name}
        </h3>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-[12px] font-medium text-[var(--color-txt-secondary)] mb-1.5">
            아이디
          </label>
          <input
            type="text"
            value={id}
            onChange={(e) => setId(e.target.value)}
            disabled={isLoading}
            autoComplete="username"
            className="w-full px-4 py-2.5 rounded-xl bg-[rgba(255,255,255,0.06)] border-[0.5px] border-[rgba(255,255,255,0.15)] text-[14px] text-[var(--color-txt-primary)] placeholder:text-[var(--color-txt-secondary)] focus:outline-none focus:border-[rgba(255,255,255,0.3)] transition-colors"
            placeholder="금융기관 아이디"
          />
        </div>

        <div>
          <label className="block text-[12px] font-medium text-[var(--color-txt-secondary)] mb-1.5">
            비밀번호
          </label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={isLoading}
            autoComplete="current-password"
            className="w-full px-4 py-2.5 rounded-xl bg-[rgba(255,255,255,0.06)] border-[0.5px] border-[rgba(255,255,255,0.15)] text-[14px] text-[var(--color-txt-primary)] placeholder:text-[var(--color-txt-secondary)] focus:outline-none focus:border-[rgba(255,255,255,0.3)] transition-colors"
            placeholder="비밀번호"
          />
        </div>

        {error && (
          <p className="text-[13px] text-[var(--color-txt-negative)] text-center">{error}</p>
        )}

        <div className="flex gap-2 pt-2">
          <button
            type="button"
            onClick={onCancel}
            disabled={isLoading}
            className="flex-1 py-2.5 rounded-xl text-[13px] font-medium text-[var(--color-txt-secondary)] bg-[rgba(255,255,255,0.06)] border-[0.5px] border-[rgba(255,255,255,0.12)] hover:bg-[rgba(255,255,255,0.1)] transition-colors disabled:opacity-50"
          >
            취소
          </button>
          <button
            type="submit"
            disabled={isLoading || !id.trim() || !password.trim()}
            className="flex-1 py-2.5 rounded-xl text-[13px] font-semibold text-white bg-gradient-to-r from-[#6366f1] to-[#818cf8] hover:from-[#5558e6] hover:to-[#7578f3] transition-all disabled:opacity-50"
          >
            {isLoading ? '연결 중...' : '연결하기'}
          </button>
        </div>
      </form>
    </GlassCard>
  )
}
