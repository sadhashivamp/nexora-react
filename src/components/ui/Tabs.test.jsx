import { useState } from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import Tabs from './Tabs'

const TABS = [
  { value: 'a', label: 'Profile' },
  { value: 'b', label: 'Security' },
  { value: 'c', label: 'Help' },
]

function Harness() {
  const [value, setValue] = useState('a')
  return (
    <Tabs label="Settings" tabs={TABS} value={value} onChange={setValue}>
      Panel {value}
    </Tabs>
  )
}

describe('Tabs', () => {
  it('moves between tabs with the arrow keys and wraps around', async () => {
    const user = userEvent.setup()
    render(<Harness />)
    await user.click(screen.getByRole('tab', { name: 'Profile' }))

    await user.keyboard('{ArrowRight}')
    expect(screen.getByRole('tab', { name: 'Security' })).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByRole('tabpanel')).toHaveTextContent('Panel b')

    await user.keyboard('{ArrowLeft}{ArrowLeft}')
    expect(screen.getByRole('tab', { name: 'Help' })).toHaveFocus() // wrapped from first to last
  })

  it('keeps only the active tab in the Tab order (roving tabindex)', () => {
    render(<Harness />)
    expect(screen.getByRole('tab', { name: 'Profile' })).toHaveAttribute('tabindex', '0')
    expect(screen.getByRole('tab', { name: 'Help' })).toHaveAttribute('tabindex', '-1')
  })
})
