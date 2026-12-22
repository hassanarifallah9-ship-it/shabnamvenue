import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const badgeVariants = cva(
  'inline-flex items-center rounded-md px-2.5 py-0.5 text-xs font-medium',
  {
    variants: {
      variant: {
        default: 'bg-navy/10 text-navy',
        gold: 'bg-gold/20 text-gold-dark',
        success: 'bg-success/20 text-success ring-1 ring-success/25',
        warning: 'bg-warning/10 text-warning',
        danger: 'bg-danger/20 text-danger ring-1 ring-danger/25',
        muted: 'bg-muted/15 text-muted',
        outline: 'border border-border text-charcoal',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
)

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />
}
