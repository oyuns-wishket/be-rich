import { describe, it, expect, vi } from 'vitest'
import { render, fireEvent } from '@testing-library/react'
import { GlassCheckbox } from '../glass-checkbox'

describe('GlassCheckbox', () => {
  it('renders unchecked state', () => {
    const { container } = render(<GlassCheckbox checked={false} onChange={() => {}} />)
    const el = container.firstChild as HTMLElement
    expect(el.className).not.toContain('bg-gradient-to-br')
  })

  it('renders checked state with gradient', () => {
    const { container } = render(<GlassCheckbox checked={true} onChange={() => {}} />)
    const el = container.firstChild as HTMLElement
    expect(el.className).toContain('bg-gradient-to-br')
  })

  it('calls onChange when clicked', () => {
    const onChange = vi.fn()
    const { container } = render(<GlassCheckbox checked={false} onChange={onChange} />)
    fireEvent.click(container.firstChild as HTMLElement)
    expect(onChange).toHaveBeenCalledWith(true)
  })

  it('toggles value on click', () => {
    const onChange = vi.fn()
    const { container } = render(<GlassCheckbox checked={true} onChange={onChange} />)
    fireEvent.click(container.firstChild as HTMLElement)
    expect(onChange).toHaveBeenCalledWith(false)
  })
})
