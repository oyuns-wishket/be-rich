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
