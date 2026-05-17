'use client'

import { cn } from '@/shared/ui'
import { BANKS, CARDS, SECURITIES, INSURANCES, type Institution } from '@/shared/config/institutions'

type InstitutionPickerProps = {
  onSelect: (institution: Institution) => void
  disabledCodes?: string[]
}

export function InstitutionPicker({ onSelect, disabledCodes = [] }: InstitutionPickerProps) {
  return (
    <div className="space-y-6">
      <Section title="은행" institutions={BANKS} onSelect={onSelect} disabledCodes={disabledCodes} />
      <Section title="카드" institutions={CARDS} onSelect={onSelect} disabledCodes={disabledCodes} />
      <Section title="증권" institutions={SECURITIES} onSelect={onSelect} disabledCodes={disabledCodes} />
      <Section title="보험" institutions={INSURANCES} onSelect={onSelect} disabledCodes={disabledCodes} />
    </div>
  )
}

function Section({
  title,
  institutions,
  onSelect,
  disabledCodes,
}: {
  title: string
  institutions: Institution[]
  onSelect: (inst: Institution) => void
  disabledCodes: string[]
}) {
  return (
    <div>
      <h3 className="text-[13px] font-semibold text-[var(--color-txt-secondary)] mb-2">{title}</h3>
      <div className="grid grid-cols-3 gap-2">
        {institutions.map((inst) => {
          const isDisabled = disabledCodes.includes(inst.code)
          return (
            <button
              key={inst.code}
              type="button"
              disabled={isDisabled}
              onClick={() => onSelect(inst)}
              className={cn(
                'text-left px-4 py-3 rounded-[14px] border-[0.5px] transition-all duration-150',
                'bg-[rgba(255,255,255,0.06)] border-[rgba(255,255,255,0.12)]',
                'hover:bg-[rgba(255,255,255,0.1)] hover:border-[rgba(255,255,255,0.2)]',
                isDisabled && 'opacity-40 cursor-not-allowed hover:bg-[rgba(255,255,255,0.06)]'
              )}
            >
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
              {isDisabled && (
                <span className="text-[11px] text-[var(--color-txt-secondary)] mt-0.5 block">연결됨</span>
              )}
            </button>
          )
        })}
      </div>
    </div>
  )
}
