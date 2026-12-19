import { Star } from 'lucide-react'
import Card from '@/components/ui/Card'
import Skeleton from '@/components/ui/Skeleton'
import { useFetch } from '@/hooks/useFetch'
import { formatDate } from '@/utils/format'

const GITHUB_USER = 'sadhashivamp'

async function fetchRepos({ signal }) {
  const response = await fetch(
    `https://api.github.com/users/${GITHUB_USER}/repos?sort=updated&per_page=5`,
    { signal, headers: { Accept: 'application/vnd.github+json' } },
  )
  // Without a token GitHub allows 60 requests per hour per IP; 403 means that limit is used up.
  if (response.status === 403) throw new Error('GitHub rate limit reached. Try again later.')
  if (!response.ok) throw new Error(`GitHub error (${response.status})`)
  return response.json()
}

export default function GitHubWidget() {
  const { data: repos, error, isLoading, refetch } = useFetch(fetchRepos, [])

  return (
    <Card>
      <Card.Header>
        <Card.Title>Recent GitHub activity</Card.Title>
        <Card.Description>Public repositories of @{GITHUB_USER}</Card.Description>
      </Card.Header>
      <Card.Content>
        {isLoading ? (
          <div className="flex flex-col gap-2">
            <Skeleton className="h-5 w-full" />
            <Skeleton className="h-5 w-4/5" />
            <Skeleton className="h-5 w-3/5" />
          </div>
        ) : error ? (
          <p className="text-sm text-muted">
            {error.message}{' '}
            <button type="button" onClick={refetch} className="font-medium text-brand-600">
              Retry
            </button>
          </p>
        ) : repos.length === 0 ? (
          <p className="text-sm text-muted">No public repositories yet.</p>
        ) : (
          <ul className="flex flex-col divide-y divide-border">
            {repos.map((repo) => (
              <li key={repo.id} className="flex items-center justify-between gap-3 py-2 text-sm">
                <a
                  href={repo.html_url}
                  target="_blank"
                  rel="noreferrer"
                  className="truncate font-medium hover:underline"
                >
                  {repo.name}
                </a>
                <span className="flex shrink-0 items-center gap-3 text-xs text-muted">
                  <span className="flex items-center gap-1">
                    <Star className="size-3" aria-hidden="true" /> {repo.stargazers_count}
                  </span>
                  {formatDate(repo.pushed_at)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </Card.Content>
    </Card>
  )
}
