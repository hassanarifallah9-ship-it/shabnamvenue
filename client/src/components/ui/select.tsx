import * as React from 'react'
import { createPortal } from 'react-dom'
import { Check, ChevronDown } from 'lucide-react'
import { cn } from '@/lib/utils'

const SELECT_MENU_MAX_HEIGHT = 240

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {}

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  ({ className, children, ...props }, ref) => (
    <div className="relative w-full">
      <select
        className={cn(
          'flex h-10 w-full cursor-pointer appearance-none rounded-lg border border-black/15 bg-white px-3 py-2 pr-9 text-sm text-black shadow-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black/20 disabled:cursor-not-allowed disabled:opacity-50',
          className
        )}
        ref={ref}
        {...props}
      >
        {children}
      </select>
      <ChevronDown
        className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-500"
        aria-hidden
      />
    </div>
  )
)
Select.displayName = 'Select'

export type SelectMenuOption = { value: string; label: string }

type SelectMenuProps = {
  id?: string
  value: string
  onChange: (value: string) => void
  options: SelectMenuOption[]
  className?: string
  disabled?: boolean
}

/** Custom listbox — matches admin modal accent (not native OS select menu). */
export function SelectMenu({
  id,
  value,
  onChange,
  options,
  className,
  disabled = false,
}: SelectMenuProps) {
  const [open, setOpen] = React.useState(false)
  const [menuStyle, setMenuStyle] = React.useState<React.CSSProperties>({})
  const rootRef = React.useRef<HTMLDivElement>(null)
  const triggerRef = React.useRef<HTMLButtonElement>(null)
  const listRef = React.useRef<HTMLUListElement>(null)
  const selected = options.find((o) => o.value === value)

  const updateMenuPosition = React.useCallback(() => {
    const trigger = triggerRef.current
    if (!trigger) return
    const rect = trigger.getBoundingClientRect()
    const spaceBelow = window.innerHeight - rect.bottom
    const spaceAbove = rect.top
    const openUp =
      spaceBelow < Math.min(SELECT_MENU_MAX_HEIGHT, 160) && spaceAbove > spaceBelow

    if (openUp) {
      setMenuStyle({
        position: 'fixed',
        left: rect.left,
        width: rect.width,
        bottom: window.innerHeight - rect.top + 6,
        maxHeight: Math.min(SELECT_MENU_MAX_HEIGHT, Math.max(80, spaceAbove - 12)),
        zIndex: 250,
      })
    } else {
      setMenuStyle({
        position: 'fixed',
        left: rect.left,
        top: rect.bottom + 6,
        width: rect.width,
        maxHeight: Math.min(SELECT_MENU_MAX_HEIGHT, Math.max(80, spaceBelow - 12)),
        zIndex: 250,
      })
    }
  }, [])

  React.useLayoutEffect(() => {
    if (!open) return
    updateMenuPosition()
    window.addEventListener('resize', updateMenuPosition)
    window.addEventListener('scroll', updateMenuPosition, true)
    return () => {
      window.removeEventListener('resize', updateMenuPosition)
      window.removeEventListener('scroll', updateMenuPosition, true)
    }
  }, [open, updateMenuPosition])

  React.useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open])

  React.useEffect(() => {
    function onPointerDown(e: MouseEvent) {
      const target = e.target as Node
      if (rootRef.current?.contains(target)) return
      if (listRef.current?.contains(target)) return
      setOpen(false)
    }
    document.addEventListener('mousedown', onPointerDown)
    return () => document.removeEventListener('mousedown', onPointerDown)
  }, [])

  return (
    <div className={cn('relative w-full', className)} ref={rootRef}>
      <button
        ref={triggerRef}
        type="button"
        id={id}
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => {
          if (!disabled) setOpen((v) => !v)
        }}
        className={cn(
          'flex h-10 w-full cursor-pointer items-center justify-between gap-2 rounded-lg border border-black/15 bg-white px-3 py-2 text-left text-sm text-black shadow-sm transition-colors hover:bg-neutral-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-750/40 disabled:cursor-not-allowed disabled:opacity-50',
          open && 'border-neutral-750/30 ring-2 ring-neutral-750/20'
        )}
      >
        <span
          className={cn(
            'truncate',
            value ? 'font-medium text-black' : 'font-normal text-neutral-500'
          )}
        >
          {selected?.label ?? 'Select…'}
        </span>
        <ChevronDown
          className={cn(
            'h-4 w-4 shrink-0 text-neutral-500 transition-transform duration-100',
            open && 'rotate-180'
          )}
          aria-hidden
        />
      </button>
      {open
        ? createPortal(
            <ul
              ref={listRef}
              role="listbox"
              aria-labelledby={id}
              style={menuStyle}
              className="overflow-auto rounded-xl border border-black/10 bg-white py-1.5 shadow-lg ring-1 ring-black/5 animate-fade-in-fast motion-reduce:animate-none"
            >
              {options.map((opt) => {
                const isSelected = opt.value === value
                return (
                  <li key={opt.value} role="presentation">
                    <button
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      onClick={() => {
                        onChange(opt.value)
                        setOpen(false)
                      }}
                      className={cn(
                        'mx-1.5 flex w-[calc(100%-0.75rem)] cursor-pointer items-center gap-2 rounded-lg px-2.5 py-2.5 text-left text-sm transition-colors duration-100',
                        isSelected
                          ? 'bg-neutral-750 font-semibold text-white'
                          : 'text-black hover:bg-neutral-100'
                      )}
                    >
                      <span className="flex h-4 w-4 shrink-0 items-center justify-center">
                        {isSelected ? <Check className="h-3.5 w-3.5" strokeWidth={2.5} /> : null}
                      </span>
                      <span className="truncate">{opt.label}</span>
                    </button>
                  </li>
                )
              })}
            </ul>,
            document.body
          )
        : null}
    </div>
  )
}
