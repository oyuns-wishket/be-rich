import { describe, it, expect, vi } from 'vitest'
import { render, fireEvent } from '@testing-library/react'
import { PinInput } from '../pin-input'

describe('PinInput', () => {
  it('renders 6 input elements', () => {
    const { container } = render(<PinInput value="" onChange={vi.fn()} />)
    expect(container.querySelectorAll('input')).toHaveLength(6)
  })

  it('calls onChange with concatenated digit string on input', () => {
    const onChange = vi.fn()
    const { container } = render(<PinInput value="" onChange={onChange} />)
    const inputs = container.querySelectorAll('input')
    fireEvent.change(inputs[0], { target: { value: '1' } })
    expect(onChange).toHaveBeenCalledWith('1')
  })

  it('calls onChange appending digits up to 6', () => {
    const onChange = vi.fn()
    const { container } = render(<PinInput value="12345" onChange={onChange} />)
    const inputs = container.querySelectorAll('input')
    fireEvent.change(inputs[5], { target: { value: '6' } })
    expect(onChange).toHaveBeenCalledWith('123456')
  })

  it('is disabled when disabled prop is true', () => {
    const { container } = render(<PinInput value="" onChange={vi.fn()} disabled />)
    const inputs = container.querySelectorAll('input')
    inputs.forEach((input) => {
      expect((input as HTMLInputElement).disabled).toBe(true)
    })
  })
})
