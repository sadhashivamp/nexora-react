import { cn } from '@/utils/cn'

// Compound components: <Card> plus small building blocks the caller arranges freely.
// The alternative, <Card title="" subtitle="" footer="" headerAction="" ...>, keeps growing props.

function Card({ className, children, ...rest }) {
  return (
    <div
      className={cn('rounded-xl border border-border bg-surface shadow-sm', className)}
      {...rest}
    >
      {children}
    </div>
  )
}

function CardHeader({ className, children, ...rest }) {
  return (
    <div className={cn('flex flex-col gap-1 p-6 pb-0', className)} {...rest}>
      {children}
    </div>
  )
}

function CardTitle({ as: Heading = 'h3', className, children, ...rest }) {
  return (
    <Heading className={cn('text-base font-semibold', className)} {...rest}>
      {children}
    </Heading>
  )
}

function CardDescription({ className, children, ...rest }) {
  return (
    <p className={cn('text-sm text-muted', className)} {...rest}>
      {children}
    </p>
  )
}

function CardContent({ className, children, ...rest }) {
  return (
    <div className={cn('p-6', className)} {...rest}>
      {children}
    </div>
  )
}

function CardFooter({ className, children, ...rest }) {
  return (
    <div
      className={cn('flex items-center gap-2 border-t border-border px-6 py-4', className)}
      {...rest}
    >
      {children}
    </div>
  )
}

Card.Header = CardHeader
Card.Title = CardTitle
Card.Description = CardDescription
Card.Content = CardContent
Card.Footer = CardFooter

export default Card
