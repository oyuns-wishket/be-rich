'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { GlassCard } from '@/shared/ui'
import { useAuthStore } from '../model/auth-store'
import { hashPin } from '../model/pin-hash'
import { PinInput } from './pin-input'

type Step = 'enter' | 'confirm'

export function LoginForm() {
  const router = useRouter()
  const { isSetup, pinHash, setPinHash } = useAuthStore()

  const [step, setStep] = useState<Step>('enter')
  const [firstPin, setFirstPin] = useState('')

  const [pin, setPin] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  const reset = () => {
    setPin('')
    setError(null)
    setFirstPin('')
    setStep('enter')
  }

  const handleSetupEnter = (value: string) => {
    setPin(value)
    setError(null)
    if (value.length === 6) {
      setFirstPin(value)
      setPin('')
      setStep('confirm')
    }
  }

  const handleSetupConfirm = async (value: string) => {
    setPin(value)
    setError(null)
    if (value.length === 6) {
      if (value !== firstPin) {
        setError('PIN이 일치하지 않습니다. 다시 입력해 주세요.')
        setPin('')
        return
      }
      await submitPin(value)
    }
  }

  const handleLoginEnter = async (value: string) => {
    setPin(value)
    setError(null)
    if (value.length === 6) {
      await submitPin(value, pinHash ?? undefined)
    }
  }

  const submitPin = async (enteredPin: string, existingHash?: string) => {
    setIsLoading(true)
    try {
      const hash = existingHash ?? (await hashPin(enteredPin))

      const res = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pin: enteredPin, pinHash: hash }),
      })

      if (!res.ok) {
        setError('PIN이 올바르지 않습니다.')
        setPin('')
        return
      }

      if (!isSetup) {
        setPinHash(hash)
      }

      router.push('/')
    } catch {
      setError('오류가 발생했습니다. 다시 시도해 주세요.')
      setPin('')
    } finally {
      setIsLoading(false)
    }
  }

  if (!isSetup) {
    return (
      <GlassCard className="px-8 py-10 flex flex-col items-center gap-6 w-full max-w-sm">
        <div className="text-center">
          <h2 className="text-[20px] font-bold text-[var(--color-txt-primary)] mb-1">
            PIN 설정
          </h2>
          <p className="text-[13px] text-[var(--color-txt-secondary)]">
            {step === 'enter'
              ? '사용할 6자리 PIN을 입력하세요'
              : 'PIN을 한 번 더 입력하세요'}
          </p>
        </div>

        <PinInput
          value={pin}
          onChange={step === 'enter' ? handleSetupEnter : handleSetupConfirm}
          disabled={isLoading}
          error={error !== null}
        />

        {error && (
          <p className="text-[13px] text-[var(--color-txt-negative)] text-center">{error}</p>
        )}

        {step === 'confirm' && !error && (
          <button
            type="button"
            onClick={reset}
            className="text-[12px] text-[var(--color-txt-secondary)] underline underline-offset-2"
          >
            처음부터 다시 입력
          </button>
        )}
      </GlassCard>
    )
  }

  return (
    <GlassCard className="px-8 py-10 flex flex-col items-center gap-6 w-full max-w-sm">
      <div className="text-center">
        <h2 className="text-[20px] font-bold text-[var(--color-txt-primary)] mb-1">
          PIN 입력
        </h2>
        <p className="text-[13px] text-[var(--color-txt-secondary)]">
          6자리 PIN을 입력하세요
        </p>
      </div>

      <PinInput
        value={pin}
        onChange={handleLoginEnter}
        disabled={isLoading}
        error={error !== null}
      />

      {error && (
        <p className="text-[13px] text-[var(--color-txt-negative)] text-center">{error}</p>
      )}

      {isLoading && (
        <p className="text-[12px] text-[var(--color-txt-secondary)]">확인 중...</p>
      )}
    </GlassCard>
  )
}
