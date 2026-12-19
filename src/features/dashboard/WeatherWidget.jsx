import { CloudSun } from 'lucide-react'
import Card from '@/components/ui/Card'
import Skeleton from '@/components/ui/Skeleton'
import { useFetch } from '@/hooks/useFetch'

const CITY = { name: 'Hyderabad', latitude: 17.385, longitude: 78.4867 }

// WMO weather codes used by Open-Meteo, grouped into plain words.
function describeWeather(code) {
  if (code === 0) return 'Clear sky'
  if (code <= 3) return 'Partly cloudy'
  if (code === 45 || code === 48) return 'Fog'
  if (code >= 51 && code <= 57) return 'Drizzle'
  if (code >= 61 && code <= 67) return 'Rain'
  if (code >= 71 && code <= 77) return 'Snow'
  if (code >= 80 && code <= 82) return 'Rain showers'
  if (code >= 95) return 'Thunderstorm'
  return 'Unknown'
}

// A third-party API with no key. It isn't our backend, so it uses fetch directly instead of apiClient
// (apiClient would attach our auth token to someone else's server).
async function fetchWeather({ signal }) {
  const url = new URL('https://api.open-meteo.com/v1/forecast')
  url.search = new URLSearchParams({
    latitude: CITY.latitude,
    longitude: CITY.longitude,
    current: 'temperature_2m,weather_code,wind_speed_10m',
    timezone: 'auto',
  })
  const response = await fetch(url, { signal })
  // fetch only rejects on network errors; HTTP errors must be checked by hand.
  if (!response.ok) throw new Error(`Weather service error (${response.status})`)
  const data = await response.json()
  return data.current
}

export default function WeatherWidget() {
  const { data, error, isLoading, refetch } = useFetch(fetchWeather, [])

  return (
    <Card>
      <Card.Header>
        <Card.Title>Weather in {CITY.name}</Card.Title>
        <Card.Description>Live from Open-Meteo</Card.Description>
      </Card.Header>
      <Card.Content>
        {isLoading ? (
          <Skeleton className="h-16 w-full" />
        ) : error ? (
          <p className="text-sm text-muted">
            Weather is unavailable.{' '}
            <button type="button" onClick={refetch} className="font-medium text-brand-600">
              Retry
            </button>
          </p>
        ) : (
          <div className="flex items-center gap-4">
            <CloudSun className="size-10 text-amber-500" aria-hidden="true" />
            <div>
              <p className="text-3xl font-semibold tabular-nums">
                {Math.round(data.temperature_2m)}°C
              </p>
              <p className="text-sm text-muted">
                {describeWeather(data.weather_code)} · wind {Math.round(data.wind_speed_10m)} km/h
              </p>
            </div>
          </div>
        )}
      </Card.Content>
    </Card>
  )
}
