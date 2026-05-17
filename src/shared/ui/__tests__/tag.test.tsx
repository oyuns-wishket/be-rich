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
