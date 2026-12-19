import { useState } from 'react'
import { ShieldCheck } from 'lucide-react'
import Badge from '@/components/ui/Badge'
import Button from '@/components/ui/Button'
import Card from '@/components/ui/Card'
import OtpInput from '@/components/ui/OtpInput'
import { useToast } from '@/components/ui/toast/useToast'
import { useInterval } from '@/hooks/useInterval'
import { tokenStorage } from '@/services/tokenStorage'
import { decodeJwt } from '@/utils/jwt'

const DEMO_CODE = '123456'

function formatRemaining(ms) {
  if (ms <= 0) return 'expired (it refreshes on the next request)'
  const totalSeconds = Math.floor(ms / 1000)
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = String(totalSeconds % 60).padStart(2, '0')
  return `${minutes}:${seconds}`
}

function SessionCountdown() {
  const [now, setNow] = useState(() => Date.now())
  // Re-render once a second; useInterval clears the timer when this unmounts.
  useInterval(() => setNow(Date.now()), 1000)

  // Read the token on each tick: the interceptor may have refreshed it in the meantime.
  const payload = decodeJwt(tokenStorage.getAccessToken() ?? '')
  const expiresAt = payload?.exp ? payload.exp * 1000 : null

  return (
    <p className="text-sm">
      Access token expires in{' '}
      <strong className="tabular-nums">
        {expiresAt ? formatRemaining(expiresAt - now) : 'unknown'}
      </strong>
      <span className="block text-xs text-muted">
        Read from the JWT&apos;s <code>exp</code> claim. Decoding a token is not verifying it: only
        the server can do that.
      </span>
    </p>
  )
}

export default function SecuritySettings() {
  const toast = useToast()
  const [code, setCode] = useState('')
  const [error, setError] = useState(false)
  const [isEnabled, setIsEnabled] = useState(false)

  function verify(event) {
    event.preventDefault()
    if (code === DEMO_CODE) {
      setIsEnabled(true)
      setError(false)
      toast.success('Two-step verification is on (demo)')
    } else {
      setError(true)
    }
  }

  return (
    <div className="grid gap-6">
      <Card>
        <Card.Header>
          <Card.Title as="h2">Session</Card.Title>
        </Card.Header>
        <Card.Content>
          <SessionCountdown />
        </Card.Content>
      </Card>

      <Card>
        <Card.Header>
          <div className="flex items-center gap-2">
            <Card.Title as="h2">Two-step verification</Card.Title>
            {isEnabled && <Badge variant="success">On</Badge>}
          </div>
          <Card.Description>
            Demo: enter <code>{DEMO_CODE}</code>. Try pasting it, or using Backspace and the arrow
            keys.
          </Card.Description>
        </Card.Header>
        <Card.Content>
          {isEnabled ? (
            <p className="flex items-center gap-2 text-sm text-emerald-700 dark:text-emerald-300">
              <ShieldCheck className="size-5" aria-hidden="true" /> Your account asks for a code at
              sign-in.
            </p>
          ) : (
            <form onSubmit={verify} className="flex flex-col items-start gap-3">
              <OtpInput
                value={code}
                onChange={(next) => (setCode(next), setError(false))}
                hasError={error}
              />
              {error && (
                <p role="alert" className="text-xs text-red-600 dark:text-red-400">
                  That code isn&apos;t right. Try {DEMO_CODE}.
                </p>
              )}
              <Button type="submit" disabled={code.length < 6}>
                Verify and turn on
              </Button>
            </form>
          )}
        </Card.Content>
      </Card>
    </div>
  )
}
