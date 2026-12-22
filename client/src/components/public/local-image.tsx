import { cn } from '@/lib/utils'

export interface LocalImageProps {
  webp: string
  jpg: string
  alt: string
  className?: string
  imgClassName?: string
  loading?: 'lazy' | 'eager'
  sizes?: string
}

export function LocalImage({
  webp,
  jpg,
  alt,
  className,
  imgClassName,
  loading = 'lazy',
  sizes,
}: LocalImageProps) {
  return (
    <picture className={cn('block overflow-hidden', className)}>
      <source srcSet={webp} type="image/webp" sizes={sizes} />
      <img
        src={jpg}
        alt={alt}
        loading={loading}
        sizes={sizes}
        className={cn('h-full w-full object-cover', imgClassName)}
      />
    </picture>
  )
}