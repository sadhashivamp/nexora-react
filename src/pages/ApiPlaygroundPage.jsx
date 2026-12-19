import { useEffect, useRef, useState } from 'react'
import { Ban } from 'lucide-react'
import PageHeader from '@/components/common/PageHeader'
import Badge from '@/components/ui/Badge'
import Button from '@/components/ui/Button'
import Card from '@/components/ui/Card'
import { env } from '@/config/env'
import { apiClient, authEvents } from '@/services/apiClient'
import { tokenStorage } from '@/services/tokenStorage'

const SCENARIOS = [
  { label: 'Real API: 3 products', path: '/products?limit=3&select=title,price', real: true },
  { label: '401 Unauthorized', path: '/mock/status/401' },
  { label: '403 Forbidden', path: '/mock/status/403' },
  { label: '404 Not found', path: '/mock/status/404' },
  { label: '500 Server error', path: '/mock/status/500' },
  { label: 'Slow (5 s)', path: '/mock/slow' },
  { label: 'Empty list', path: '/mock/empty' },
  { label: 'Unexpected shape', path: '/mock/unexpected-shape' },
  { label: 'Network error', path: '/mock/network-error' },
]

const initialResult = { status: 'idle', path: null, data: null, error: null, ms: null }

export default function ApiPlaygroundPage() {
  const [result, setResult] = useState(initialResult)
  const controllerRef = useRef(null)

  // Abort any in-flight request if the user leaves the page.
  useEffect(() => () => controllerRef.current?.abort(), [])

  async function run(path) {
    controllerRef.current?.abort() // only one request at a time: cancel the previous one
    const controller = new AbortController()
    controllerRef.current = controller

    const startedAt = performance.now()
    setResult({ ...initialResult, status: 'loading', path })

    try {
      // Status scenarios show the raw error; the refresh demo below shows the 401 recovery.
      const response = await apiClient.get(path, {
        signal: controller.signal,
        skipAuthRefresh: path.startsWith('/mock/status/'),
      })
      setResult({
        status: 'success',
        path,
        data: response.data,
        error: null,
        ms: Math.round(performance.now() - startedAt),
      })
    } catch (error) {
      // error is always an ApiError here, thanks to the response interceptor.
      setResult({
        status: 'error',
        path,
        data: null,
        error: { code: error.code, status: error.status, message: error.message },
        ms: Math.round(performance.now() - startedAt),
      })
    }
  }

  const isLoading = result.status === 'loading'

  // --- Token refresh demo -------------------------------------------------
  const [refreshCount, setRefreshCount] = useState(0)
  const [demo, setDemo] = useState({
    phase: 'idle',
    results: [],
    tokenBefore: null,
    tokenAfter: null,
  })

  useEffect(() => {
    const onRefreshed = () => setRefreshCount((count) => count + 1)
    authEvents.addEventListener('token-refreshed', onRefreshed)
    return () => authEvents.removeEventListener('token-refreshed', onRefreshed)
  }, [])

  const tokenTail = () => tokenStorage.getAccessToken()?.slice(-6) ?? 'none'

  async function expireToken() {
    await apiClient.post('/mock/expire-token')
    setDemo({ phase: 'expired', results: [], tokenBefore: tokenTail(), tokenAfter: null })
  }

  async function fireFiveRequests() {
    setDemo((current) => ({ ...current, phase: 'running', results: [] }))
    const settled = await Promise.allSettled(
      Array.from({ length: 5 }, () => apiClient.get('/mock/protected')),
    )
    setDemo((current) => ({
      ...current,
      phase: 'done',
      tokenAfter: tokenTail(),
      results: settled.map((outcome) =>
        outcome.status === 'fulfilled' ? 'OK (retried with new token)' : outcome.reason.code,
      ),
    }))
  }

  return (
    <div className="max-w-4xl">
      <title>API playground · NEXORA</title>
      <PageHeader
        title="API playground"
        description="Fire real and mocked requests through the shared Axios client and see the normalised result."
      />

      {!env.enableMocks && (
        <p className="mt-4 rounded-lg border border-border bg-surface p-3 text-sm text-muted">
          Mocks are off (VITE_ENABLE_MOCKS is not &quot;true&quot;), so only the real API scenario
          will work.
        </p>
      )}

      <Card className="mt-8">
        <Card.Header>
          <Card.Title>Token refresh demo</Card.Title>
          <Card.Description>
            Expire your access token, then send 5 requests at once. All 5 get a 401, the interceptor
            makes ONE refresh call, and replays every request with the new token.
          </Card.Description>
        </Card.Header>
        <Card.Content className="flex flex-col gap-4">
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" onClick={expireToken}>
              1. Expire my access token
            </Button>
            <Button onClick={fireFiveRequests} disabled={demo.phase === 'running'}>
              2. Fire 5 requests at once
            </Button>
            <Badge variant="brand">Refresh calls this visit: {refreshCount}</Badge>
          </div>
          {demo.phase !== 'idle' && (
            <dl className="grid gap-1 text-sm sm:grid-cols-[10rem_1fr]">
              <dt className="text-muted">Token before</dt>
              <dd>…{demo.tokenBefore}</dd>
              <dt className="text-muted">Token after</dt>
              <dd>{demo.tokenAfter ? `…${demo.tokenAfter}` : '—'}</dd>
              <dt className="text-muted">Results</dt>
              <dd>{demo.results.length ? demo.results.join(' · ') : 'waiting'}</dd>
            </dl>
          )}
        </Card.Content>
      </Card>

      <div className="mt-6 grid gap-6 lg:grid-cols-[18rem_1fr]">
        <Card>
          <Card.Header>
            <Card.Title>Scenarios</Card.Title>
          </Card.Header>
          <Card.Content className="flex flex-col gap-2">
            {SCENARIOS.map((scenario) => (
              <Button
                key={scenario.path}
                variant={scenario.real ? 'primary' : 'secondary'}
                className="justify-start"
                onClick={() => run(scenario.path)}
              >
                {scenario.label}
              </Button>
            ))}
            <Button
              variant="ghost"
              className="justify-start"
              disabled={!isLoading}
              onClick={() => controllerRef.current?.abort()}
              leftIcon={<Ban className="size-4" aria-hidden="true" />}
            >
              Cancel request
            </Button>
          </Card.Content>
        </Card>

        <Card>
          <Card.Header>
            <div className="flex flex-wrap items-center gap-2">
              <Card.Title>Result</Card.Title>
              {result.status === 'loading' && <Badge variant="brand">Loading…</Badge>}
              {result.status === 'success' && <Badge variant="success">Success</Badge>}
              {result.status === 'error' && <Badge variant="danger">{result.error.code}</Badge>}
              {result.ms !== null && <Badge>{result.ms} ms</Badge>}
            </div>
            {result.path && (
              <Card.Description>
                GET <code>{env.apiUrl + result.path}</code>
              </Card.Description>
            )}
          </Card.Header>
          <Card.Content>
            {result.status === 'idle' ? (
              <p className="text-sm text-muted">Pick a scenario to send a request.</p>
            ) : (
              <pre className="max-h-96 overflow-auto rounded-lg bg-background p-4 text-xs leading-relaxed">
                {result.status === 'loading'
                  ? 'Waiting for the server…'
                  : JSON.stringify(result.status === 'error' ? result.error : result.data, null, 2)}
              </pre>
            )}
          </Card.Content>
        </Card>
      </div>
    </div>
  )
}
