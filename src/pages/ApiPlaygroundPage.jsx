import { useEffect, useRef, useState } from 'react'
import { Ban } from 'lucide-react'
import PageHeader from '@/components/common/PageHeader'
import Badge from '@/components/ui/Badge'
import Button from '@/components/ui/Button'
import Card from '@/components/ui/Card'
import { env } from '@/config/env'
import { apiClient } from '@/services/apiClient'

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
      const response = await apiClient.get(path, { signal: controller.signal })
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

      <div className="mt-8 grid gap-6 lg:grid-cols-[18rem_1fr]">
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
