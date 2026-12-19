import { useRef } from 'react'
import { cn } from '@/utils/cn'

/**
 * One box per digit. Typing moves forward, Backspace moves back, arrows navigate,
 * and pasting "123456" fills every box. `value` is a string, e.g. "12".
 */
export default function OtpInput({
  length = 6,
  value,
  onChange,
  label = 'Verification code',
  hasError = false,
}) {
  const inputsRef = useRef([])
  const digits = Array.from({ length }, (_, index) => value[index] ?? '')

  const focusBox = (index) => inputsRef.current[Math.max(0, Math.min(length - 1, index))]?.focus()

  function setDigit(index, digit) {
    const next = digits.slice()
    next[index] = digit
    onChange(next.join('').slice(0, length))
  }

  function handleChange(event, index) {
    const digit = event.target.value.replace(/\D/g, '').slice(-1) // keep the last typed digit only
    if (!digit) return
    setDigit(index, digit)
    focusBox(index + 1)
  }

  function handleKeyDown(event, index) {
    if (event.key === 'Backspace') {
      event.preventDefault()
      if (digits[index]) setDigit(index, '')
      else {
        setDigit(index - 1, '')
        focusBox(index - 1)
      }
    } else if (event.key === 'ArrowLeft') focusBox(index - 1)
    else if (event.key === 'ArrowRight') focusBox(index + 1)
  }

  function handlePaste(event) {
    const pasted = event.clipboardData.getData('text').replace(/\D/g, '').slice(0, length)
    if (!pasted) return
    event.preventDefault()
    onChange(pasted)
    focusBox(pasted.length)
  }

  return (
    <fieldset>
      <legend className="mb-2 text-sm font-medium">{label}</legend>
      <div className="flex gap-2" onPaste={handlePaste}>
        {digits.map((digit, index) => (
          <input
            key={index}
            ref={(element) => {
              inputsRef.current[index] = element
            }}
            value={digit}
            onChange={(event) => handleChange(event, index)}
            onKeyDown={(event) => handleKeyDown(event, index)}
            onFocus={(event) => event.target.select()}
            inputMode="numeric"
            autoComplete={index === 0 ? 'one-time-code' : 'off'}
            maxLength={1}
            aria-label={`Digit ${index + 1} of ${length}`}
            aria-invalid={hasError || undefined}
            className={cn(
              'size-11 rounded-lg border bg-surface text-center text-lg font-semibold tabular-nums focus:border-brand-500 focus:outline-2 focus:outline-brand-500/30',
              hasError ? 'border-red-500' : 'border-border',
            )}
          />
        ))}
      </div>
    </fieldset>
  )
}
