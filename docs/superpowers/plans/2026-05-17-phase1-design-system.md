# Phase 1: Design System & Common UI — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implement the confirmed iOS glassmorphism design system as Tailwind CSS tokens and reusable React components, producing a visual demo page matching the approved glass-v9-center-dark mockup.

**Architecture:** All design tokens live in `globals.css` as CSS custom properties consumed by Tailwind v4. Glass UI components live in `src/shared/ui/` following FSD conventions — each component in its own file, re-exported through `index.ts`. A demo page at `src/app/page.tsx` composes all components with mock data to verify the design matches the reference.

**Tech Stack:** Next.js 16 (App Router), React 19, Tailwind CSS v4, class-variance-authority (CVA), clsx + tailwind-merge (cn utility)

**Design Reference:** `.superpowers/brainstorm/20717-1779000318/content/glass-v9-center-dark.html`

---

## File Structure

```
src/
├── app/
│   ├── globals.css              # Modify: CSS custom properties + glass utility classes
│   ├── layout.tsx               # Modify: Add GlassBackground, font stack
│   └── page.tsx                 # Modify: Demo page with all components + mock data
├── shared/
│   ├── ui/
│   │   ├── cn.ts                # Create: cn() utility (clsx + tailwind-merge)
│   │   ├── glass-background.tsx # Create: Background layers (pastel + dark overlay + blobs)
│   │   ├── glass-card.tsx       # Create: Glass panel with 3 variants
│   │   ├── glass-checkbox.tsx   # Create: Checkbox with glass styling
│   │   ├── segmented-control.tsx# Create: Tab-like segmented control
│   │   ├── transaction-row.tsx  # Create: Single transaction row
│   │   ├── summary-card.tsx     # Create: Domain summary card
│   │   ├── tag.tsx              # Create: Category tag badge
│   │   ├── amount-text.tsx      # Create: Amount with auto pos/neg color
│   │   ├── app-shell.tsx        # Create: Layout shell (container + header)
│   │   └── index.ts             # Modify: Re-export all components
│   └── lib/
│       └── format.ts            # Already exists, no changes needed
└── shared/ui/__tests__/
    ├── cn.test.ts               # Create: cn utility tests
    ├── glass-card.test.tsx      # Create: GlassCard render tests
    ├── glass-checkbox.test.tsx  # Create: GlassCheckbox tests
    ├── segmented-control.test.tsx # Create: SegmentedControl tests
    ├── amount-text.test.tsx     # Create: AmountText tests
    └── tag.test.tsx             # Create: Tag tests
```

---

### Task 1: cn() Utility

**Files:**
- Create: `src/shared/ui/cn.ts`
- Test: `src/shared/ui/__tests__/cn.test.ts`

- [ ] **Step 1: Write the failing test**

```ts
// src/shared/ui/__tests__/cn.test.ts
import { describe, it, expect } from 'vitest'
import { cn } from '../cn'

describe('cn', () => {
  it('merges class names', () => {
    expect(cn('foo', 'bar')).toBe('foo bar')
  })

  it('handles conditional classes', () => {
    expect(cn('base', false && 'hidden', 'extra')).toBe('base extra')
  })

  it('resolves tailwind conflicts with last-wins', () => {
    expect(cn('p-4', 'p-2')).toBe('p-2')
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run src/shared/ui/__tests__/cn.test.ts`
Expected: FAIL — cannot find module `../cn`

- [ ] **Step 3: Write minimal implementation**

```ts
// src/shared/ui/cn.ts
import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run src/shared/ui/__tests__/cn.test.ts`
Expected: PASS (3 tests)

- [ ] **Step 5: Commit**

```bash
git add src/shared/ui/cn.ts src/shared/ui/__tests__/cn.test.ts
git commit -m "feat: add cn() utility for tailwind class merging"
```

---

### Task 2: CSS Design Tokens

**Files:**
- Modify: `src/app/globals.css`

- [ ] **Step 1: Replace globals.css with design tokens**

```css
/* src/app/globals.css */
@import "tailwindcss";
@import "tw-animate-css";

@theme {
  /* Background layers */
  --color-bg-pastel: linear-gradient(155deg, #e8e0f0 0%, #c8dced 25%, #d5e8df 45%, #e8dfd0 65%, #e0d0e0 85%, #d0dce8 100%);

  /* Text */
  --color-txt-primary: rgba(255, 255, 255, 0.92);
  --color-txt-secondary: rgba(255, 255, 255, 0.4);
  --color-txt-negative: #fca5a5;
  --color-txt-positive: #6ee7b7;

  /* Glass backgrounds */
  --color-glass-bg: rgba(255, 255, 255, 0.08);
  --color-glass-sm-bg: rgba(255, 255, 255, 0.06);
  --color-glass-seg-bg: rgba(255, 255, 255, 0.05);

  /* Glass borders */
  --color-glass-border: rgba(255, 255, 255, 0.15);
  --color-glass-sm-border: rgba(255, 255, 255, 0.12);
  --color-glass-seg-border: rgba(255, 255, 255, 0.1);

  /* Glass highlight (inset top) */
  --color-glass-highlight: rgba(255, 255, 255, 0.18);
  --color-glass-sm-highlight: rgba(255, 255, 255, 0.12);
  --color-glass-seg-highlight: rgba(255, 255, 255, 0.08);

  /* Hover */
  --color-glass-hover: rgba(255, 255, 255, 0.1);
  --color-row-hover: rgba(255, 255, 255, 0.03);

  /* Dividers */
  --color-divider: rgba(255, 255, 255, 0.05);
  --color-divider-strong: rgba(255, 255, 255, 0.06);

  /* Checkbox active */
  --color-checkbox-from: #6366f1;
  --color-checkbox-to: #818cf8;

  /* Domain colors */
  --color-domain-bank: #60a5fa;
  --color-domain-securities: #a78bfa;
  --color-domain-insurance: #fbbf24;
  --color-domain-card: #f87171;

  /* Tag colors */
  --color-tag-food: #fdba74;
  --color-tag-transport: #93c5fd;
  --color-tag-subscription: #c4b5fd;
  --color-tag-income: #6ee7b7;
  --color-tag-shopping: #f9a8d4;
  --color-tag-insurance: #d1d5db;

  /* Tag shared */
  --color-tag-bg: rgba(255, 255, 255, 0.06);
  --color-tag-border: rgba(255, 255, 255, 0.06);

  /* Mesh blob colors */
  --color-blob-1: rgba(167, 139, 250, 0.25);
  --color-blob-2: rgba(96, 165, 250, 0.22);
  --color-blob-3: rgba(110, 231, 183, 0.22);
  --color-blob-4: rgba(251, 191, 36, 0.15);
  --color-blob-5: rgba(244, 114, 182, 0.15);
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'SF Pro Display', 'SF Pro Text', sans-serif;
  -webkit-font-smoothing: antialiased;
}
```

- [ ] **Step 2: Verify build passes**

Run: `npm run build`
Expected: Build succeeds (CSS tokens are valid)

- [ ] **Step 3: Commit**

```bash
git add src/app/globals.css
git commit -m "feat: add glass design system CSS tokens in globals.css"
```

---

### Task 3: GlassBackground Component

**Files:**
- Create: `src/shared/ui/glass-background.tsx`

- [ ] **Step 1: Write the component**

```tsx
// src/shared/ui/glass-background.tsx
'use client'

export function GlassBackground() {
  return (
    <>
      {/* Dark diagonal overlay */}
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

      {/* Mesh blobs */}
      <div className="fixed inset-0 pointer-events-none -z-1">
        <div
          className="absolute rounded-full"
          style={{
            top: '-20px', left: '20px', width: '280px', height: '280px',
            background: 'var(--color-blob-1)', filter: 'blur(70px)',
          }}
        />
        <div
          className="absolute rounded-full"
          style={{
            top: '180px', right: '0px', width: '300px', height: '300px',
            background: 'var(--color-blob-2)', filter: 'blur(70px)',
          }}
        />
        <div
          className="absolute rounded-full"
          style={{
            bottom: '180px', left: '0px', width: '220px', height: '220px',
            background: 'var(--color-blob-3)', filter: 'blur(60px)',
          }}
        />
        <div
          className="absolute rounded-full"
          style={{
            bottom: '-20px', right: '40px', width: '240px', height: '240px',
            background: 'var(--color-blob-4)', filter: 'blur(60px)',
          }}
        />
        <div
          className="absolute rounded-full"
          style={{
            top: '42%', left: '10%', width: '260px', height: '260px',
            background: 'var(--color-blob-5)', filter: 'blur(70px)',
          }}
        />
      </div>
    </>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add src/shared/ui/glass-background.tsx
git commit -m "feat: add GlassBackground component with dark overlay and mesh blobs"
```

---

### Task 4: GlassCard Component

**Files:**
- Create: `src/shared/ui/glass-card.tsx`
- Test: `src/shared/ui/__tests__/glass-card.test.tsx`

- [ ] **Step 1: Write the failing test**

```tsx
// src/shared/ui/__tests__/glass-card.test.tsx
import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { GlassCard } from '../glass-card'

describe('GlassCard', () => {
  it('renders children', () => {
    render(<GlassCard>Hello</GlassCard>)
    expect(screen.getByText('Hello')).toBeDefined()
  })

  it('applies default variant classes', () => {
    const { container } = render(<GlassCard>Content</GlassCard>)
    const el = container.firstChild as HTMLElement
    expect(el.className).toContain('rounded-[18px]')
  })

  it('applies sm variant classes', () => {
    const { container } = render(<GlassCard variant="sm">Content</GlassCard>)
    const el = container.firstChild as HTMLElement
    expect(el.className).toContain('rounded-[14px]')
  })

  it('applies seg variant classes', () => {
    const { container } = render(<GlassCard variant="seg">Content</GlassCard>)
    const el = container.firstChild as HTMLElement
    expect(el.className).toContain('rounded-[12px]')
  })

  it('merges custom className', () => {
    const { container } = render(<GlassCard className="p-8">Content</GlassCard>)
    const el = container.firstChild as HTMLElement
    expect(el.className).toContain('p-8')
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run src/shared/ui/__tests__/glass-card.test.tsx`
Expected: FAIL — cannot find module `../glass-card`

- [ ] **Step 3: Write minimal implementation**

```tsx
// src/shared/ui/glass-card.tsx
import { type ReactNode } from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from './cn'

const glassVariants = cva('relative backdrop-saturate-[1.8] transition-all', {
  variants: {
    variant: {
      default: [
        'rounded-[18px]',
        'bg-[var(--color-glass-bg)]',
        'backdrop-blur-[40px]',
        'border-[0.5px] border-[var(--color-glass-border)]',
        'shadow-[inset_0_0.5px_0_var(--color-glass-highlight),0_1px_2px_rgba(0,0,0,0.15)]',
      ],
      sm: [
        'rounded-[14px]',
        'bg-[var(--color-glass-sm-bg)]',
        'backdrop-blur-[30px]',
        'border-[0.5px] border-[var(--color-glass-sm-border)]',
        'shadow-[inset_0_0.5px_0_var(--color-glass-sm-highlight)]',
      ],
      seg: [
        'rounded-[12px]',
        'bg-[var(--color-glass-seg-bg)]',
        'backdrop-blur-[25px]',
        'border-[0.5px] border-[var(--color-glass-seg-border)]',
        'shadow-[inset_0_0.5px_0_var(--color-glass-seg-highlight)]',
      ],
    },
  },
  defaultVariants: {
    variant: 'default',
  },
})

type GlassCardProps = {
  children: ReactNode
  className?: string
} & VariantProps<typeof glassVariants>

export function GlassCard({ children, variant, className }: GlassCardProps) {
  return (
    <div className={cn(glassVariants({ variant }), className)}>
      {children}
    </div>
  )
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run src/shared/ui/__tests__/glass-card.test.tsx`
Expected: PASS (5 tests)

- [ ] **Step 5: Commit**

```bash
git add src/shared/ui/glass-card.tsx src/shared/ui/__tests__/glass-card.test.tsx
git commit -m "feat: add GlassCard component with default/sm/seg variants"
```

---

### Task 5: AmountText Component

**Files:**
- Create: `src/shared/ui/amount-text.tsx`
- Test: `src/shared/ui/__tests__/amount-text.test.tsx`

- [ ] **Step 1: Write the failing test**

```tsx
// src/shared/ui/__tests__/amount-text.test.tsx
import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { AmountText } from '../amount-text'

describe('AmountText', () => {
  it('renders formatted positive amount with + prefix', () => {
    render(<AmountText amount={3200000} />)
    expect(screen.getByText('+₩3,200,000')).toBeDefined()
  })

  it('renders formatted negative amount with - prefix', () => {
    render(<AmountText amount={-6500} />)
    expect(screen.getByText('-₩6,500')).toBeDefined()
  })

  it('applies positive color for positive amounts', () => {
    const { container } = render(<AmountText amount={1000} />)
    const el = container.firstChild as HTMLElement
    expect(el.className).toContain('text-[var(--color-txt-positive)]')
  })

  it('applies negative color for negative amounts', () => {
    const { container } = render(<AmountText amount={-1000} />)
    const el = container.firstChild as HTMLElement
    expect(el.className).toContain('text-[var(--color-txt-negative)]')
  })

  it('renders zero as ₩0', () => {
    render(<AmountText amount={0} />)
    expect(screen.getByText('₩0')).toBeDefined()
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run src/shared/ui/__tests__/amount-text.test.tsx`
Expected: FAIL — cannot find module `../amount-text`

- [ ] **Step 3: Write minimal implementation**

```tsx
// src/shared/ui/amount-text.tsx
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
    <span
      className={cn(
        'text-sm font-bold tracking-tight',
        colorClass,
        className,
      )}
    >
      {formatAmount(amount)}
    </span>
  )
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run src/shared/ui/__tests__/amount-text.test.tsx`
Expected: PASS (5 tests)

- [ ] **Step 5: Commit**

```bash
git add src/shared/ui/amount-text.tsx src/shared/ui/__tests__/amount-text.test.tsx
git commit -m "feat: add AmountText component with auto positive/negative coloring"
```

---

### Task 6: Tag Component

**Files:**
- Create: `src/shared/ui/tag.tsx`
- Test: `src/shared/ui/__tests__/tag.test.tsx`

- [ ] **Step 1: Write the failing test**

```tsx
// src/shared/ui/__tests__/tag.test.tsx
import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { Tag, type TagCategory } from '../tag'

describe('Tag', () => {
  it('renders tag text', () => {
    render(<Tag category="food">식비</Tag>)
    expect(screen.getByText('식비')).toBeDefined()
  })

  it('applies category-specific text color', () => {
    const { container } = render(<Tag category="transport">교통</Tag>)
    const el = container.firstChild as HTMLElement
    expect(el.className).toContain('text-[var(--color-tag-transport)]')
  })

  const categories: TagCategory[] = ['food', 'transport', 'subscription', 'income', 'shopping', 'insurance']
  categories.forEach((cat) => {
    it(`renders ${cat} category without error`, () => {
      const { container } = render(<Tag category={cat}>{cat}</Tag>)
      expect(container.firstChild).toBeDefined()
    })
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run src/shared/ui/__tests__/tag.test.tsx`
Expected: FAIL — cannot find module `../tag`

- [ ] **Step 3: Write minimal implementation**

```tsx
// src/shared/ui/tag.tsx
import { type ReactNode } from 'react'
import { cn } from './cn'

export type TagCategory =
  | 'food'
  | 'transport'
  | 'subscription'
  | 'income'
  | 'shopping'
  | 'insurance'

const categoryColorMap: Record<TagCategory, string> = {
  food: 'text-[var(--color-tag-food)]',
  transport: 'text-[var(--color-tag-transport)]',
  subscription: 'text-[var(--color-tag-subscription)]',
  income: 'text-[var(--color-tag-income)]',
  shopping: 'text-[var(--color-tag-shopping)]',
  insurance: 'text-[var(--color-tag-insurance)]',
}

type TagProps = {
  category: TagCategory
  children: ReactNode
  className?: string
}

export function Tag({ category, children, className }: TagProps) {
  return (
    <span
      className={cn(
        'inline-block text-[11px] font-semibold',
        'px-2.5 py-0.5 rounded-md',
        'bg-[var(--color-tag-bg)]',
        'border-[0.5px] border-[var(--color-tag-border)]',
        categoryColorMap[category],
        className,
      )}
    >
      {children}
    </span>
  )
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run src/shared/ui/__tests__/tag.test.tsx`
Expected: PASS (8 tests)

- [ ] **Step 5: Commit**

```bash
git add src/shared/ui/tag.tsx src/shared/ui/__tests__/tag.test.tsx
git commit -m "feat: add Tag component with 6 category color variants"
```

---

### Task 7: GlassCheckbox Component

**Files:**
- Create: `src/shared/ui/glass-checkbox.tsx`
- Test: `src/shared/ui/__tests__/glass-checkbox.test.tsx`

- [ ] **Step 1: Write the failing test**

```tsx
// src/shared/ui/__tests__/glass-checkbox.test.tsx
import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { GlassCheckbox } from '../glass-checkbox'

describe('GlassCheckbox', () => {
  it('renders unchecked state', () => {
    const { container } = render(
      <GlassCheckbox checked={false} onChange={() => {}} />
    )
    const el = container.firstChild as HTMLElement
    expect(el.className).not.toContain('bg-gradient-to-br')
  })

  it('renders checked state with checkmark', () => {
    const { container } = render(
      <GlassCheckbox checked={true} onChange={() => {}} />
    )
    const el = container.firstChild as HTMLElement
    expect(el.className).toContain('bg-gradient-to-br')
  })

  it('calls onChange when clicked', () => {
    const onChange = vi.fn()
    const { container } = render(
      <GlassCheckbox checked={false} onChange={onChange} />
    )
    fireEvent.click(container.firstChild as HTMLElement)
    expect(onChange).toHaveBeenCalledWith(true)
  })

  it('toggles value on click', () => {
    const onChange = vi.fn()
    const { container } = render(
      <GlassCheckbox checked={true} onChange={onChange} />
    )
    fireEvent.click(container.firstChild as HTMLElement)
    expect(onChange).toHaveBeenCalledWith(false)
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run src/shared/ui/__tests__/glass-checkbox.test.tsx`
Expected: FAIL — cannot find module `../glass-checkbox`

- [ ] **Step 3: Write minimal implementation**

```tsx
// src/shared/ui/glass-checkbox.tsx
'use client'

import { cn } from './cn'

type GlassCheckboxProps = {
  checked: boolean
  onChange: (checked: boolean) => void
  className?: string
}

export function GlassCheckbox({ checked, onChange, className }: GlassCheckboxProps) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={cn(
        'w-[22px] h-[22px] rounded-[7px] flex-shrink-0',
        'flex items-center justify-center',
        'transition-all duration-200',
        checked
          ? [
              'bg-gradient-to-br from-[var(--color-checkbox-from)] to-[var(--color-checkbox-to)]',
              'border-transparent',
              'shadow-[0_2px_8px_rgba(99,102,241,0.35),inset_0_1px_0_rgba(255,255,255,0.2)]',
            ]
          : [
              'bg-[rgba(255,255,255,0.03)]',
              'border-[1.5px] border-[rgba(255,255,255,0.15)]',
            ],
        className,
      )}
    >
      {checked && (
        <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
          <path
            d="M2 5.5L4 7.5L8 3"
            stroke="white"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )}
    </button>
  )
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run src/shared/ui/__tests__/glass-checkbox.test.tsx`
Expected: PASS (4 tests)

- [ ] **Step 5: Commit**

```bash
git add src/shared/ui/glass-checkbox.tsx src/shared/ui/__tests__/glass-checkbox.test.tsx
git commit -m "feat: add GlassCheckbox component with indigo gradient active state"
```

---

### Task 8: SegmentedControl Component

**Files:**
- Create: `src/shared/ui/segmented-control.tsx`
- Test: `src/shared/ui/__tests__/segmented-control.test.tsx`

- [ ] **Step 1: Write the failing test**

```tsx
// src/shared/ui/__tests__/segmented-control.test.tsx
import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { SegmentedControl } from '../segmented-control'

const segments = ['전체', '은행', '카드', '증권', '보험']

describe('SegmentedControl', () => {
  it('renders all segments', () => {
    render(
      <SegmentedControl
        segments={segments}
        activeIndex={0}
        onChange={() => {}}
      />
    )
    segments.forEach((seg) => {
      expect(screen.getByText(seg)).toBeDefined()
    })
  })

  it('marks the active segment', () => {
    render(
      <SegmentedControl
        segments={segments}
        activeIndex={2}
        onChange={() => {}}
      />
    )
    const activeButton = screen.getByText('카드')
    expect(activeButton.className).toContain('font-semibold')
  })

  it('calls onChange with index when clicked', () => {
    const onChange = vi.fn()
    render(
      <SegmentedControl
        segments={segments}
        activeIndex={0}
        onChange={onChange}
      />
    )
    fireEvent.click(screen.getByText('증권'))
    expect(onChange).toHaveBeenCalledWith(3)
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run src/shared/ui/__tests__/segmented-control.test.tsx`
Expected: FAIL — cannot find module `../segmented-control`

- [ ] **Step 3: Write minimal implementation**

```tsx
// src/shared/ui/segmented-control.tsx
'use client'

import { GlassCard } from './glass-card'
import { cn } from './cn'

type SegmentedControlProps = {
  segments: string[]
  activeIndex: number
  onChange: (index: number) => void
  className?: string
}

export function SegmentedControl({
  segments,
  activeIndex,
  onChange,
  className,
}: SegmentedControlProps) {
  return (
    <GlassCard variant="seg" className={cn('inline-flex p-[3px]', className)}>
      {segments.map((label, index) => (
        <button
          key={label}
          type="button"
          onClick={() => onChange(index)}
          className={cn(
            'px-4 py-[7px] rounded-[9px] text-[13px] cursor-pointer',
            'transition-all duration-200',
            index === activeIndex
              ? [
                  'bg-[var(--color-glass-hover)]',
                  'text-[var(--color-txt-primary)] font-semibold',
                  'shadow-[0_1px_4px_rgba(0,0,0,0.1),inset_0_0.5px_0_rgba(255,255,255,0.1)]',
                ]
              : 'text-[rgba(255,255,255,0.28)] font-medium',
          )}
        >
          {label}
        </button>
      ))}
    </GlassCard>
  )
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run src/shared/ui/__tests__/segmented-control.test.tsx`
Expected: PASS (3 tests)

- [ ] **Step 5: Commit**

```bash
git add src/shared/ui/segmented-control.tsx src/shared/ui/__tests__/segmented-control.test.tsx
git commit -m "feat: add SegmentedControl component with glass styling"
```

---

### Task 9: SummaryCard Component

**Files:**
- Create: `src/shared/ui/summary-card.tsx`

- [ ] **Step 1: Write the component**

```tsx
// src/shared/ui/summary-card.tsx
import { type ReactNode } from 'react'
import { GlassCard } from './glass-card'
import { cn } from './cn'

type SummaryCardProps = {
  label: string
  dotColor: string
  children: ReactNode
  className?: string
}

export function SummaryCard({ label, dotColor, children, className }: SummaryCardProps) {
  return (
    <GlassCard
      variant="sm"
      className={cn(
        'p-3.5 transition-all duration-250',
        'hover:bg-[var(--color-glass-hover)] hover:-translate-y-0.5',
        'hover:shadow-[inset_0_0.5px_0_rgba(255,255,255,0.2),0_8px_24px_rgba(0,0,0,0.15)]',
        className,
      )}
    >
      <div className="flex items-center gap-1.5 text-[11px] font-medium text-[var(--color-txt-secondary)] mb-1.5">
        <span
          className="w-1.5 h-1.5 rounded-full"
          style={{ background: dotColor }}
        />
        {label}
      </div>
      <div className="text-base font-bold text-[var(--color-txt-primary)] tracking-tight">
        {children}
      </div>
    </GlassCard>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add src/shared/ui/summary-card.tsx
git commit -m "feat: add SummaryCard component with domain dot color"
```

---

### Task 10: TransactionRow Component

**Files:**
- Create: `src/shared/ui/transaction-row.tsx`

- [ ] **Step 1: Write the component**

```tsx
// src/shared/ui/transaction-row.tsx
'use client'

import { GlassCheckbox } from './glass-checkbox'
import { AmountText } from './amount-text'
import { Tag, type TagCategory } from './tag'
import { cn } from './cn'

export type TransactionRowData = {
  id: string
  name: string
  meta: string
  amount: number
  dotColor: string
  tagCategory: TagCategory
  tagLabel: string
}

type TransactionRowProps = {
  data: TransactionRowData
  checked: boolean
  onCheckedChange: (checked: boolean) => void
  className?: string
}

export function TransactionRow({
  data,
  checked,
  onCheckedChange,
  className,
}: TransactionRowProps) {
  return (
    <div
      className={cn(
        'flex items-center px-5 py-3.5',
        'border-b-[0.5px] border-[var(--color-divider)]',
        'transition-colors duration-150',
        'hover:bg-[var(--color-row-hover)]',
        'last:border-b-0',
        className,
      )}
    >
      <GlassCheckbox
        checked={checked}
        onChange={onCheckedChange}
        className="mr-3.5"
      />
      <span
        className="w-2 h-2 rounded-full mr-3 flex-shrink-0"
        style={{ background: data.dotColor }}
      />
      <div className="flex-1 min-w-0">
        <div className="text-sm font-semibold text-[var(--color-txt-primary)] truncate">
          {data.name}
        </div>
        <div className="text-[11px] text-[var(--color-txt-secondary)]">
          {data.meta}
        </div>
      </div>
      <AmountText amount={data.amount} className="mr-3.5 text-sm" />
      <Tag category={data.tagCategory}>{data.tagLabel}</Tag>
    </div>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add src/shared/ui/transaction-row.tsx
git commit -m "feat: add TransactionRow component composing checkbox, amount, and tag"
```

---

### Task 11: AppShell Component

**Files:**
- Create: `src/shared/ui/app-shell.tsx`

- [ ] **Step 1: Write the component**

```tsx
// src/shared/ui/app-shell.tsx
import { type ReactNode } from 'react'
import { cn } from './cn'

type AppShellProps = {
  title: string
  date?: string
  children: ReactNode
  className?: string
}

export function AppShell({ title, date, children, className }: AppShellProps) {
  return (
    <div className={cn('max-w-[920px] mx-auto px-6 py-10 relative z-1', className)}>
      <header className="flex justify-between items-center mb-6">
        <h1 className="text-[22px] font-bold text-[var(--color-txt-primary)]">
          {title}
        </h1>
        {date && (
          <span className="text-[13px] font-medium text-[var(--color-txt-secondary)]">
            {date}
          </span>
        )}
      </header>
      {children}
    </div>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add src/shared/ui/app-shell.tsx
git commit -m "feat: add AppShell layout component with header"
```

---

### Task 12: Public API (index.ts) & Root Layout

**Files:**
- Modify: `src/shared/ui/index.ts`
- Modify: `src/app/layout.tsx`

- [ ] **Step 1: Update shared/ui/index.ts to re-export all components**

```ts
// src/shared/ui/index.ts
export { cn } from './cn'
export { GlassBackground } from './glass-background'
export { GlassCard } from './glass-card'
export { GlassCheckbox } from './glass-checkbox'
export { SegmentedControl } from './segmented-control'
export { SummaryCard } from './summary-card'
export { TransactionRow, type TransactionRowData } from './transaction-row'
export { Tag, type TagCategory } from './tag'
export { AmountText } from './amount-text'
export { AppShell } from './app-shell'
```

- [ ] **Step 2: Update layout.tsx with GlassBackground and body styling**

```tsx
// src/app/layout.tsx
import type { Metadata } from 'next'
import { GlassBackground } from '@/shared/ui'
import './globals.css'

export const metadata: Metadata = {
  title: 'Be Rich - 내 자산 한눈에',
  description: '카드, 계좌, 증권, 보험 통합 조회 대시보드',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="ko">
      <body
        className="min-h-screen antialiased overflow-x-hidden"
        style={{
          background:
            'linear-gradient(155deg, #e8e0f0 0%, #c8dced 25%, #d5e8df 45%, #e8dfd0 65%, #e0d0e0 85%, #d0dce8 100%)',
        }}
      >
        <GlassBackground />
        {children}
      </body>
    </html>
  )
}
```

- [ ] **Step 3: Commit**

```bash
git add src/shared/ui/index.ts src/app/layout.tsx
git commit -m "feat: wire up public API exports and glass background in root layout"
```

---

### Task 13: Demo Dashboard Page

**Files:**
- Modify: `src/app/page.tsx`

- [ ] **Step 1: Write the demo page composing all components with mock data**

```tsx
// src/app/page.tsx
'use client'

import { useState } from 'react'
import {
  AppShell,
  GlassCard,
  SummaryCard,
  SegmentedControl,
  TransactionRow,
  type TransactionRowData,
  AmountText,
} from '@/shared/ui'

const MOCK_TRANSACTIONS: TransactionRowData[] = [
  { id: '1', name: '스타벅스 강남역점', meta: '05.17 · 삼성카드', amount: -6500, dotColor: '#22d3ee', tagCategory: 'food', tagLabel: '식비' },
  { id: '2', name: 'Netflix 정기결제', meta: '05.15 · 신한카드 · 해외', amount: -17000, dotColor: '#a78bfa', tagCategory: 'subscription', tagLabel: '구독' },
  { id: '3', name: '카카오T 택시', meta: '05.15 · 현대카드', amount: -12800, dotColor: '#60a5fa', tagCategory: 'transport', tagLabel: '교통' },
  { id: '4', name: '급여 입금', meta: '05.14 · 국민은행', amount: 3200000, dotColor: '#fbbf24', tagCategory: 'income', tagLabel: '소득' },
  { id: '5', name: '쿠팡 로켓배송', meta: '05.13 · 삼성카드', amount: -43200, dotColor: '#f472b6', tagCategory: 'shopping', tagLabel: '쇼핑' },
  { id: '6', name: '편의점 CU 서초점', meta: '05.13 · 현대카드', amount: -4800, dotColor: '#22d3ee', tagCategory: 'food', tagLabel: '식비' },
  { id: '7', name: '삼성생명 보험료', meta: '05.10 · 자동이체', amount: -89000, dotColor: '#9ca3af', tagCategory: 'insurance', tagLabel: '보험' },
]

const SEGMENTS = ['전체', '은행', '카드', '증권', '보험']

export default function DashboardPage() {
  const [activeSegment, setActiveSegment] = useState(0)
  const [checkedIds, setCheckedIds] = useState<Set<string>>(new Set(['1', '2', '4']))

  const toggleChecked = (id: string, checked: boolean) => {
    setCheckedIds((prev) => {
      const next = new Set(prev)
      if (checked) next.add(id)
      else next.delete(id)
      return next
    })
  }

  const checkedTotal = MOCK_TRANSACTIONS
    .filter((t) => checkedIds.has(t.id))
    .reduce((sum, t) => sum + t.amount, 0)

  return (
    <AppShell title="Be Rich" date="2026년 5월 17일">
      {/* Hero */}
      <GlassCard className="px-7 py-6 mb-3">
        <div className="text-[13px] font-medium text-[var(--color-txt-secondary)] mb-1.5">
          내 자산 총액
        </div>
        <div className="text-4xl font-bold text-[var(--color-txt-primary)] tracking-[-1.5px] mb-1.5">
          ₩ 47,832,100
        </div>
        <span className="inline-flex items-center gap-1 text-[13px] font-semibold text-[var(--color-txt-positive)] bg-[rgba(16,185,129,0.12)] px-2.5 py-0.5 rounded-lg border-[0.5px] border-[rgba(16,185,129,0.15)]">
          ▲ 3.2% · +₩1,480,000
        </span>
      </GlassCard>

      {/* Summary Cards */}
      <div className="grid grid-cols-4 gap-2.5 mb-3">
        <SummaryCard label="은행" dotColor="var(--color-domain-bank)">
          ₩32.1M
        </SummaryCard>
        <SummaryCard label="증권" dotColor="var(--color-domain-securities)">
          <span className="text-[var(--color-txt-positive)]">₩12.4M</span>
        </SummaryCard>
        <SummaryCard label="보험" dotColor="var(--color-domain-insurance)">
          ₩2.5M
        </SummaryCard>
        <SummaryCard label="카드" dotColor="var(--color-domain-card)">
          <span className="text-[var(--color-txt-negative)]">-₩820K</span>
        </SummaryCard>
      </div>

      {/* Segmented Control */}
      <SegmentedControl
        segments={SEGMENTS}
        activeIndex={activeSegment}
        onChange={setActiveSegment}
        className="mb-3"
      />

      {/* Transaction Table */}
      <GlassCard className="overflow-hidden">
        {/* Table header */}
        <div className="flex items-center px-5 py-3 border-b-[0.5px] border-[var(--color-divider-strong)] text-[11px] font-medium text-[var(--color-txt-secondary)]">
          <div className="w-9" />
          <div className="w-5" />
          <div className="flex-1">내역</div>
          <div className="w-28 text-right">금액</div>
          <div className="w-14 text-center">태그</div>
        </div>

        {/* Rows */}
        {MOCK_TRANSACTIONS.map((tx) => (
          <TransactionRow
            key={tx.id}
            data={tx}
            checked={checkedIds.has(tx.id)}
            onCheckedChange={(checked) => toggleChecked(tx.id, checked)}
          />
        ))}
      </GlassCard>

      {/* Footer */}
      <div className="flex justify-between items-center px-1 py-3.5 mt-3.5">
        <div className="flex gap-1.5 flex-wrap">
          {[
            { label: '식비', value: '₩420K' },
            { label: '교통', value: '₩85K' },
            { label: '구독', value: '₩54K' },
            { label: '쇼핑', value: '₩180K' },
          ].map((chip) => (
            <GlassCard key={chip.label} variant="sm" className="px-3 py-1.5 text-[11px] font-medium text-[var(--color-txt-secondary)]">
              {chip.label}{' '}
              <strong className="font-bold text-[rgba(255,255,255,0.88)]">
                {chip.value}
              </strong>
            </GlassCard>
          ))}
        </div>
        <div className="text-right">
          <div className="text-[11px] text-[var(--color-txt-secondary)] mb-0.5">
            체크한 항목 합계
          </div>
          <AmountText amount={checkedTotal} className="text-xl tracking-[-0.5px]" />
        </div>
      </div>
    </AppShell>
  )
}
```

- [ ] **Step 2: Run dev server and verify visually**

Run: `npm run dev`
Open: `http://localhost:3000`
Expected: The page matches the glass-v9-center-dark mockup — diagonal gradient background, glass panels, white text, working checkboxes, segmented control, and correct total calculation.

- [ ] **Step 3: Run build to verify no errors**

Run: `npm run build`
Expected: Build succeeds with no TypeScript or CSS errors.

- [ ] **Step 4: Run all tests**

Run: `npx vitest run`
Expected: All tests pass (existing format tests + all new component tests).

- [ ] **Step 5: Commit**

```bash
git add src/app/page.tsx
git commit -m "feat: add demo dashboard page composing all glass design system components"
```

---

## Self-Review

**Spec coverage:**
- ✅ `globals.css` CSS tokens — Task 2
- ✅ `GlassBackground` — Task 3
- ✅ `GlassCard` (3 variants) — Task 4
- ✅ `GlassCheckbox` — Task 7
- ✅ `SegmentedControl` — Task 8
- ✅ `TransactionRow` — Task 10
- ✅ `SummaryCard` — Task 9
- ✅ `Tag` — Task 6
- ✅ `AmountText` — Task 5
- ✅ `AppShell` — Task 11
- ✅ Demo page — Task 13
- ✅ Public API exports — Task 12

**Placeholder scan:** No TBD, TODO, or vague instructions found.

**Type consistency:** `TagCategory` type used in both `tag.tsx` and `transaction-row.tsx`. `TransactionRowData` type defined in `transaction-row.tsx` and used in `page.tsx`. `GlassCard` variant prop names (`default`, `sm`, `seg`) consistent across all usages. All verified.
