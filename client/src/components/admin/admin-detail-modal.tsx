import type { ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'
import {
  Briefcase,
  Cake,
  CalendarDays,
  Heart,
  Sparkles,
  Wine,
} from 'lucide-react'
import { formatUkDate, ukDaysUntil } from '@/lib/datetime'
import type { EventTimeSlot } from '@/lib/slots'
import { slotLabel } from '@/lib/slots'

export const adminModalAccentClass = 'bg-neutral-750'

export const adminDetailTable =
  'w-full border-collapse text-sm text-black [&_tbody_tr:nth-child(even)_td]:bg-neutral-50/60'

export const adminDetailTh = `border-b border-white/10 ${adminModalAccentClass} px-2.5 py-2.5 text-left text-[10px] font-bold uppercase tracking-wider text-white sm:px-4 sm:py-3 sm:text-[11px]`

export const adminDetailTdLabel =
  'w-[34%] border-b border-r border-black/10 px-4 py-3 align-top text-xs font-medium uppercase tracking-wide text-neutral-500'

export const adminDetailTdLabelCompact =
  'w-[4.75rem] max-w-[4.75rem] border-b border-r border-black/10 px-2.5 py-3 align-top text-[10px] font-semibold uppercase tracking-wide text-neutral-500'

export const adminDetailThCompact = `w-[4.75rem] max-w-[4.75rem] border-b border-white/10 ${adminModalAccentClass} px-2.5 py-3 text-left text-[10px] font-bold uppercase tracking-wider text-white`

export const adminDetailTd =
  'border-b border-black/10 px-2.5 py-2.5 align-top text-sm font-medium break-words text-black sm:px-4 sm:py-3'

export const adminDetailTdNowrap =
  'border-b border-black/10 px-4 py-3 align-top text-sm font-medium whitespace-nowrap text-black'

export const adminDetailRowLast = '[&_tbody_tr:last-child_td]:border-b-0'

export function AdminDetailSection({
  title,
  icon: Icon,
  children,
}: {
  title: string
  icon: LucideIcon
  children: ReactNode
}) {
  return (
    <section className="space-y-3">
      <div className="flex items-center gap-2.5">
        <span
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-white shadow-sm ${adminModalAccentClass}`}
        >
          <Icon className="h-4 w-4" strokeWidth={2} />
        </span>
        <h3 className="text-sm font-semibold tracking-tight text-black">{title}</h3>
      </div>
      <div className="overflow-x-auto rounded-xl border border-black/10 bg-white shadow-sm ring-1 ring-black/[0.04] [&_table]:w-full [&_table]:table-fixed">
        {children}
      </div>
    </section>
  )
}

function eventTypeSpotlight(eventType: string): {
  Icon: LucideIcon
  shimmer: string
  tagline: string
} {
  const key = eventType.toLowerCase()
  if (key.includes('wedding')) {
    return {
      Icon: Heart,
      shimmer: 'from-rose-200/80 via-amber-100/60 to-neutral-100',
      tagline: 'A day to remember',
    }
  }
  if (key.includes('mehndi')) {
    return {
      Icon: Sparkles,
      shimmer: 'from-amber-200/90 via-lime-100/50 to-neutral-100',
      tagline: 'Colour, music & celebration',
    }
  }
  if (key.includes('reception')) {
    return {
      Icon: Wine,
      shimmer: 'from-violet-200/70 via-rose-100/50 to-neutral-100',
      tagline: 'Evening reception',
    }
  }
  if (key.includes('birthday')) {
    return {
      Icon: Cake,
      shimmer: 'from-sky-200/80 via-pink-100/60 to-neutral-100',
      tagline: 'Birthday celebration',
    }
  }
  if (key.includes('corporate')) {
    return {
      Icon: Briefcase,
      shimmer: 'from-slate-300/70 via-neutral-200/50 to-neutral-100',
      tagline: 'Corporate hosting',
    }
  }
  return {
    Icon: CalendarDays,
    shimmer: 'from-neutral-300/60 via-white to-neutral-100',
    tagline: 'Hosted at Shabnam',
  }
}

function eventCountdownLabel(eventDate: string) {
  const days = ukDaysUntil(eventDate)
  if (days < 0) return 'Event date has passed'
  if (days === 0) return 'Happening today'
  if (days === 1) return '1 day until the event'
  return `${days} days until the event`
}


export function AdminEventSpotlight({
  eventType,
  eventDate,
  eventTimeSlot,
  guestCount,
}: {
  eventType: string
  eventDate: string
  eventTimeSlot: EventTimeSlot | string
  guestCount: number
}) {
  const { Icon, shimmer, tagline } = eventTypeSpotlight(eventType)
  return (
    <div className="animate-fade-in relative flex min-h-[11rem] flex-1 flex-col justify-between overflow-hidden rounded-xl border border-black/10 bg-white p-5 shadow-sm ring-1 ring-black/[0.04]">
      <div
        className={`booking-event-shimmer pointer-events-none absolute inset-0 bg-gradient-to-br ${shimmer}`}
      />
      <div className="booking-event-orbit pointer-events-none absolute -right-8 -top-10 h-36 w-36 rounded-full bg-black/[0.06] blur-2xl" />
      <div
        className="booking-event-orbit pointer-events-none absolute -bottom-12 -left-6 h-28 w-28 rounded-full bg-black/[0.04] blur-xl"
        style={{ animationDelay: '1.5s' }}
      />
      <div className="relative flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-neutral-500">
            Event spotlight
          </p>
          <p className="mt-1 text-xl font-bold tracking-tight text-black">{eventType}</p>
          <p className="mt-0.5 text-xs text-neutral-600">{tagline}</p>
        </div>
        <span
          className={`booking-event-float flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-white shadow-lg ${adminModalAccentClass}`}
        >
          <Icon className="h-7 w-7" strokeWidth={1.75} />
        </span>
      </div>
      <div className="relative mt-6 space-y-2 border-t border-black/10 pt-4">
        <p className="text-sm font-semibold text-black">{eventCountdownLabel(eventDate)}</p>
        <p className="text-xs text-neutral-600">
          {formatUkDate(eventDate)} · {slotLabel(eventTimeSlot)} ·{' '}
          <span className="font-medium text-black">{guestCount} guests</span>
        </p>
      </div>
    </div>
  )
}