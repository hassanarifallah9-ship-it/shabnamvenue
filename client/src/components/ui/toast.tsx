import * as React from 'react'
import { X } from 'lucide-react'
import { cn } from '@/lib/utils'

type ToastVariant = 'default' | 'success' | 'error' | 'warning'

interface ToastItem {
  id: string
  title: string
  description?: string
  variant?: ToastVariant
}

interface ToastContextValue {
  toast: (item: Omit<ToastItem, 'id'>) => void
}

const ToastContext = React.createContext<ToastContextValue | null>(null)

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = React.useState<ToastItem[]>([])
  const lastToastRef = React.useRef<{ key: string; at: number } | null>(null)

  const toast = React.useCallback((item: Omit<ToastItem, 'id'>) => {
    const key = `${item.title}|${item.description ?? ''}|${item.variant ?? 'default'}`
    const now = Date.now()
    if (lastToastRef.current?.key === key && now - lastToastRef.current.at < 5000) {
      return
    }
    lastToastRef.current = { key, at: now }

    const id = crypto.randomUUID()
    setItems((prev) => {
      const withoutDuplicate =
        item.title === 'Package rule' || item.title === 'Limit reached'
          ? prev.filter((t) => t.title !== item.title)
          : prev
      const alreadyVisible = withoutDuplicate.some(
        (t) =>
          t.title === item.title &&
          t.description === item.description &&
          t.variant === item.variant
      )
      if (alreadyVisible) return withoutDuplicate
      return [...withoutDuplicate, { ...item, id }]
    })
    window.setTimeout(() => {
      setItems((prev) => prev.filter((t) => t.id !== id))
    }, 4000)
  }, [])

  const dismiss = (id: string) => setItems((prev) => prev.filter((t) => t.id !== id))

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}
      <div className="fixed bottom-4 right-4 z-[100] flex w-full max-w-sm flex-col gap-2">
        {items.map((item) => (
          <div
            key={item.id}
            className={cn(
              'rounded-lg border bg-white p-4 shadow-lg',
              item.variant === 'success' && 'border-success/30',
              item.variant === 'error' && 'border-danger/30',
              item.variant === 'warning' && 'border-warning/30',
              (!item.variant || item.variant === 'default') && 'border-border'
            )}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm font-medium text-navy">{item.title}</p>
                {item.description && (
                  <p className="mt-1 text-sm text-muted">{item.description}</p>
                )}
              </div>
              <button type="button" onClick={() => dismiss(item.id)} aria-label="Dismiss">
                <X className="h-4 w-4 text-muted" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}

export function useToast() {
  const ctx = React.useContext(ToastContext)
  if (!ctx) throw new Error('useToast must be used within ToastProvider')
  return ctx
}
