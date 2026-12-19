import { Link, useMatches } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'

/**
 * Breadcrumbs from the route tree (NEX-203). Each route declares `handle: { crumb }` in
 * router.jsx; useMatches() returns every matched route from the root to the current page.
 * crumb can be a string or a function of the match (for dynamic segments like :id).
 */
export default function Breadcrumbs() {
  const crumbs = useMatches()
    .filter((match) => match.handle?.crumb)
    .map((match) => ({
      path: match.pathname,
      label:
        typeof match.handle.crumb === 'function' ? match.handle.crumb(match) : match.handle.crumb,
    }))

  if (crumbs.length < 2) return null // a single crumb adds nothing

  return (
    <nav aria-label="Breadcrumb" className="mb-4">
      <ol className="flex flex-wrap items-center gap-1 text-sm text-muted">
        {crumbs.map((crumb, index) => {
          const isLast = index === crumbs.length - 1
          return (
            <li key={crumb.path} className="flex items-center gap-1">
              {isLast ? (
                <span aria-current="page" className="font-medium text-foreground">
                  {crumb.label}
                </span>
              ) : (
                <>
                  <Link to={crumb.path} className="hover:text-foreground">
                    {crumb.label}
                  </Link>
                  <ChevronRight className="size-3.5" aria-hidden="true" />
                </>
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
