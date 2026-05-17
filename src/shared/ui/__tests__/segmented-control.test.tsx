import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { SegmentedControl } from '../segmented-control'

const segments = ['전체', '은행', '카드', '증권', '보험']

describe('SegmentedControl', () => {
  it('renders all segments', () => {
    render(<SegmentedControl segments={segments} activeIndex={0} onChange={() => {}} />)
    segments.forEach((seg) => {
      expect(screen.getByText(seg)).toBeDefined()
    })
  })

  it('marks the active segment', () => {
    render(<SegmentedControl segments={segments} activeIndex={2} onChange={() => {}} />)
    const activeButton = screen.getByText('카드')
    expect(activeButton.className).toContain('font-semibold')
  })

  it('calls onChange with index when clicked', () => {
    const onChange = vi.fn()
    render(<SegmentedControl segments={segments} activeIndex={0} onChange={onChange} />)
    fireEvent.click(screen.getByText('증권'))
    expect(onChange).toHaveBeenCalledWith(3)
  })
})
