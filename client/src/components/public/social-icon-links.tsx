import { socialLinks } from '@/data/site'
import { cn } from '@/lib/utils'

/** Solid round Facebook mark (white on hero/header) */
function FacebookIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
      <path d="M22 12.07C22 6.48 17.52 2 11.93 2 6.35 2 1.87 6.48 1.87 12.07c0 4.99 3.65 9.13 8.43 9.87v-6.99H7.9v-2.88h2.4V9.41c0-2.37 1.41-3.68 3.57-3.68 1.03 0 2.1.18 2.1.18v2.31h-1.18c-1.17 0-1.53.73-1.53 1.48v1.78h2.61l-.42 2.88h-2.19v7.02A10.01 10.01 0 0 0 22 12.07z" />
    </svg>
  )
}

/** Outline camera glyph (reference — stroke only) */
function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden>
      <rect
        x="3.5"
        y="3.5"
        width="17"
        height="17"
        rx="5"
        stroke="currentColor"
        strokeWidth="1.75"
      />
      <circle cx="12" cy="12" r="4.25" stroke="currentColor" strokeWidth="1.75" />
      <circle cx="17.35" cy="6.65" r="1.1" fill="currentColor" />
    </svg>
  )
}

function TikTokIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
      <path d="M14.5 4.5c.15 1.55 1.15 2.95 2.55 3.65v2.55c-1-.05-1.95-.4-2.75-.95v5.95c0 3.05-2.45 5.5-5.5 5.5S3.3 18.75 3.3 15.7s2.45-5.5 5.5-5.5c.28 0 .55.02.82.06v2.78a2.74 2.74 0 0 0-.82-.12c-1.52 0-2.75 1.23-2.75 2.75s1.23 2.75 2.75 2.75 2.75-1.23 2.75-2.75V4.5h2.38z" />
    </svg>
  )
}

const icons = {
  facebook: FacebookIcon,
  instagram: InstagramIcon,
  tiktok: TikTokIcon,
} as const

export function SocialIconLinks({
  className,
  iconClassName,
  variant = 'on-dark',
}: {
  className?: string
  iconClassName?: string
  variant?: 'on-dark' | 'on-light'
}) {
  return (
    <div className={cn('flex items-center gap-4 md:gap-5', className)}>
      {socialLinks.map((link) => {
        const Icon = icons[link.icon]
        return (
          <a
            key={link.icon}
            href={link.href}
            target="_blank"
            rel="noreferrer"
            className={cn(
              'inline-flex items-center justify-center transition-opacity hover:opacity-80',
              variant === 'on-dark' ? 'text-white' : 'text-charcoal'
            )}
            aria-label={link.label}
          >
            <Icon className={cn('h-6 w-6 shrink-0 md:h-[26px] md:w-[26px]', iconClassName)} />
          </a>
        )
      })}
    </div>
  )
}