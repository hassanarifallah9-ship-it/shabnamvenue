import { cn } from '@/lib/utils'

interface SectionHeadingProps {
  eyebrow?: string
  title: string
  description?: string
  align?: 'left' | 'center'
  className?: string
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = 'left',
  className,
}: SectionHeadingProps) {
  return (
    <div
      className={cn(
        'max-w-2xl',
        align === 'center' && 'mx-auto text-center',
        className
      )}
    >
      {eyebrow ? (
        <p className="mb-2 font-sans text-xs font-medium uppercase tracking-[0.25em] text-gold">
          {eyebrow}
        </p>
      ) : null}
      <h2
        className={cn(
          'public-section-title-sm text-navy',
          align === 'center' ? 'text-center' : 'text-left'
        )}
      >
        {title}
      </h2>
      {description ? (
        <p className="mt-3 font-sans text-base leading-relaxed text-muted">{description}</p>
      ) : null}
    </div>
  )
}