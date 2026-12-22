import * as React from 'react'
import { X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from './button'

const DIALOG_EXIT_MS = 220

interface DialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  children: React.ReactNode
  className?: string
  /**
   * When true, overlay covers only the admin main content (right of the navy sidebar).
   * Sidebar stays visible and uncovered.
   */
  contentOnly?: boolean
  /**
   * With contentOnly: panel fills the entire right content area (no side gaps).
   */
  fill?: boolean
  /** Slide-in panel on the right of the admin content area (sidebar stays visible). */
  side?: 'center' | 'right'
  /** No dimmed backdrop — click-outside still closes (admin panels over live UI). */
  transparentOverlay?: boolean
}

export function Dialog({
  open,
  onOpenChange,
  children,
  className,
  contentOnly = false,
  fill = false,
  side = 'center',
  transparentOverlay = false,
}: DialogProps) {
  const [mounted, setMounted] = React.useState(open)
  const [exiting, setExiting] = React.useState(false)

  React.useEffect(() => {
    if (open) {
      setMounted(true)
      setExiting(false)
      return
    }
    if (!mounted) return
    setExiting(true)
    const timer = window.setTimeout(() => {
      setMounted(false)
      setExiting(false)
    }, DIALOG_EXIT_MS)
    return () => window.clearTimeout(timer)
  }, [open, mounted])

  React.useEffect(() => {
    if (!mounted || exiting) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onOpenChange(false)
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [mounted, exiting, onOpenChange])

  React.useEffect(() => {
    if (!mounted) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prev
    }
  }, [mounted])

  if (!mounted) return null

  const filled = contentOnly && fill
  const sheetRight = side === 'right'

  return (
    <div
      className={cn(
        'fixed z-40 flex',
        sheetRight || contentOnly
          ? 'inset-y-0 right-0 left-0 z-50 lg:left-64'
          : 'inset-0 z-50 items-center justify-center p-2 sm:p-4 lg:p-6',
        filled
          ? 'items-stretch justify-stretch p-0'
          : sheetRight
            ? 'items-stretch justify-end p-0'
            : contentOnly
              ? 'items-center justify-center p-2 sm:p-4 lg:p-6'
              : null
      )}
    >
      {!filled ? (
        <button
          type="button"
          aria-label="Close dialog overlay"
          className={cn(
            'absolute',
            transparentOverlay
              ? 'inset-0 bg-transparent'
              : sheetRight
                ? 'inset-y-0 left-0 right-0 rounded-l-2xl bg-black/10'
                : 'inset-0 bg-black/40',
            exiting
              ? 'animate-dialog-overlay-out motion-reduce:opacity-0'
              : 'animate-dialog-overlay-in motion-reduce:opacity-100'
          )}
          onClick={() => onOpenChange(false)}
        />
      ) : null}
      <div
        role="dialog"
        aria-modal="true"
        className={cn(
          'relative z-10 border border-border bg-white',
          !sheetRight && 'shadow-xl',
          filled
            ? 'flex h-full w-full max-w-none flex-col overflow-hidden rounded-none border-0 border-l border-border'
            : sheetRight
              ? 'flex h-full w-full max-w-[min(100%,42rem)] flex-col overflow-hidden rounded-l-2xl rounded-r-none border border-r-0 border-black/10 bg-white shadow-[none] ring-0'
              : 'flex w-[min(100%,calc(100vw-1rem))] max-w-lg flex-col overflow-hidden rounded-lg',
          !filled &&
            (sheetRight
              ? exiting
                ? 'animate-dialog-sheet-out motion-reduce:translate-x-full'
                : 'animate-dialog-sheet-in motion-reduce:translate-x-0'
              : exiting
                ? 'animate-dialog-panel-out motion-reduce:opacity-0'
                : 'animate-dialog-panel-in motion-reduce:opacity-100'),
          className
        )}
      >
        {children}
      </div>
    </div>
  )
}

export function DialogHeader({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn('flex flex-col gap-1.5 border-b border-border p-4 sm:p-6', className)}
      {...props}
    />
  )
}

export function DialogTitle({ className, ...props }: React.HTMLAttributes<HTMLHeadingElement>) {
  return <h2 className={cn('text-lg font-semibold text-navy', className)} {...props} />
}

export function DialogDescription({ className, ...props }: React.HTMLAttributes<HTMLParagraphElement>) {
  return <p className={cn('text-sm text-muted', className)} {...props} />
}

export function DialogContent({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('p-4 sm:p-6', className)} {...props} />
}

export function DialogFooter({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn('flex flex-wrap justify-end gap-2 border-t border-border p-4 sm:p-6', className)}
      {...props}
    />
  )
}

export function DialogClose({ onClose }: { onClose: () => void }) {
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      className="absolute right-3 top-3"
      onClick={onClose}
      aria-label="Close"
    >
      <X className="h-4 w-4" />
    </Button>
  )
}