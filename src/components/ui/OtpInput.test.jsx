import { useState } from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import OtpInput from './OtpInput'

function Harness() {
  const [code, setCode] = useState('')
  return (
    <>
      <OtpInput value={code} onChange={setCode} />
      <output>{code}</output>
    </>
  )
}

const box = (n) => screen.getByRole('textbox', { name: `Digit ${n} of 6` })

describe('OtpInput', () => {
  it('moves to the next box as you type and ignores letters', async () => {
    const user = userEvent.setup()
    render(<Harness />)
    await user.click(box(1))
    await user.keyboard('1a2')
    expect(screen.getByRole('status')).toHaveTextContent('12')
    expect(box(3)).toHaveFocus()
  })

  it('fills every box from a paste', async () => {
    const user = userEvent.setup()
    render(<Harness />)
    await user.click(box(1))
    await user.paste('123456')
    expect(screen.getByRole('status')).toHaveTextContent('123456')
  })

  it('Backspace on an empty box clears the previous digit and moves back', async () => {
    const user = userEvent.setup()
    render(<Harness />)
    await user.click(box(1))
    await user.keyboard('12{Backspace}')
    expect(screen.getByRole('status')).toHaveTextContent(/^1$/)
    expect(box(2)).toHaveFocus()
  })
})
