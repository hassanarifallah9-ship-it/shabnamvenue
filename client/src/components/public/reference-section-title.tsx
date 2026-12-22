import { cn } from '@/lib/utils'

export function ReferenceSectionTitle({
  title,
  className,
  as: Tag = 'h2',
  inverted,
  align = 'center',
}: {
  title: string
  className?: string
  as?: 'h1' | 'h2' | 'h3'
  /** White text on dark bands */
  inverted?: boolean
  align?: 'left' | 'center'
}) {
  return (
    <Tag
      className={cn(
        'public-section-title',
        align === 'center' ? 'text-center' : 'text-left',
        inverted && 'text-white',
        className
      )}
    >
      {title}
    </Tag>
  )
}

export function ReferenceCardTitle({
  title,
  className,
}: {
  title: string
  className?: string
}) {
  return <h3 className={cn('public-card-title', className)}>{title}</h3>
}