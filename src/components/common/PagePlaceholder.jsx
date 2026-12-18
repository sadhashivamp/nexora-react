import { Construction } from 'lucide-react'
import Card from '@/components/ui/Card'
import Badge from '@/components/ui/Badge'
import PageHeader from './PageHeader'

// Temporary body for pages whose features arrive in later tickets.
export default function PagePlaceholder({ title, description, plannedIn, features }) {
  return (
    <>
      {/* React 19 hoists <title> into <head> automatically. */}
      <title>{`${title} · NEXORA`}</title>
      <PageHeader title={title} description={description} />

      <Card className="mt-8">
        <Card.Content className="flex flex-col items-center py-12 text-center">
          <Construction className="size-10 text-muted" aria-hidden="true" />
          <h2 className="mt-4 font-semibold">This module is next on the roadmap</h2>
          <Badge variant="brand" className="mt-2">
            {plannedIn}
          </Badge>
          {features && (
            <ul className="mt-6 flex flex-wrap justify-center gap-2">
              {features.map((feature) => (
                <li key={feature}>
                  <Badge>{feature}</Badge>
                </li>
              ))}
            </ul>
          )}
        </Card.Content>
      </Card>
    </>
  )
}
