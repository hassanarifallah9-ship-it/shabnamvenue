import { useEffect, useCallback } from 'react'
import { X, ChevronLeft, ChevronRight } from 'lucide-react'
import { LocalImage } from '@/components/public/local-image'
import { Button } from '@/components/ui/button'
import type { GalleryItem } from '@/data/gallery'

interface ImageLightboxProps {
  items: GalleryItem[]
  index: number
  onClose: () => void
  onChange: (index: number) => void
}

export function ImageLightbox({ items, index, onClose, onChange }: ImageLightboxProps) {
  const item = items[index]

  const goPrev = useCallback(() => {
    onChange((index - 1 + items.length) % items.length)
  }, [index, items.length, onChange])

  const goNext = useCallback(() => {
    onChange((index + 1) % items.length)
  }, [index, items.length, onChange])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowLeft') goPrev()
      if (e.key === 'ArrowRight') goNext()
    }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [onClose, goPrev, goNext])

  if (!item) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-navy/95 p-4 animate-fade-in"
      role="dialog"
      aria-modal
      aria-label={item.title}
    >
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="absolute right-4 top-4 text-white hover:bg-white/10"
        onClick={onClose}
        aria-label="Close gallery"
      >
        <X className="h-5 w-5" />
      </Button>
      {items.length > 1 ? (
        <>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="absolute left-4 top-1/2 -translate-y-1/2 text-white hover:bg-white/10"
            onClick={goPrev}
            aria-label="Previous image"
          >
            <ChevronLeft className="h-6 w-6" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="absolute right-4 top-1/2 -translate-y-1/2 text-white hover:bg-white/10 md:right-16"
            onClick={goNext}
            aria-label="Next image"
          >
            <ChevronRight className="h-6 w-6" />
          </Button>
        </>
      ) : null}
      <div className="max-h-[85vh] w-full max-w-5xl">
        <LocalImage
          webp={item.webp}
          jpg={item.jpg}
          alt={item.alt}
          loading="eager"
          className="max-h-[75vh] rounded-lg"
          imgClassName="max-h-[75vh] object-contain"
        />
        <p className="mt-3 text-center text-sm text-white/80">
          {item.title} · {item.category}
        </p>
      </div>
    </div>
  )
}