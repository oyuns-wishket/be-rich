import { cn } from './cn'

type AmountTextProps = {
  amount: number
  className?: string
}

function formatAmount(amount: number): string {
  if (amount === 0) return '₩0'
  const abs = Math.abs(amount)
  const formatted = new Intl.NumberFormat('ko-KR', {
    style: 'currency',
    currency: 'KRW',
  }).format(abs)
  if (amount > 0) return `+${formatted}`
  return `-${formatted}`
}

export function AmountText({ amount, className }: AmountTextProps) {
  const colorClass =
    amount > 0
      ? 'text-[var(--color-txt-positive)]'
      : amount < 0
        ? 'text-[var(--color-txt-negative)]'
        : 'text-[var(--color-txt-primary)]'

  return (
    <span className={cn('text-sm font-bold tracking-tight', colorClass, className)}>
      {formatAmount(amount)}
    </span>
  )
}
