import { memo, useCallback, useEffect, useMemo, useState } from 'react'
import {
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  RefreshCw,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useToast } from '@/components/ui/toast'
import {
  fetchCalendarBookings,
  type CalendarBookingItem,
} from '@/lib/admin-api'
import { EVENT_TIME_SLOTS, slotLabel, type EventTimeSlot } from '@/lib/slots'
import { formatUkMonthYear, ukDateKey } from '@/lib/datetime'
import { cn } from '@/lib/utils'
import {
  adminPage,
  adminPageHeader,
  adminPageHeaderText,
  adminPageTitle,
  adminPanel,
  adminPanelToolbar,
  adminStatGrid3,
} from '@/lib/admin-page-shell'

type DaySlots = Record<EventTimeSlot, CalendarBookingItem[]>

type MonthCell = {
  dateKey: string
  dayLabel: string
  isToday: boolean
  muted: boolean
}

const WEEKDAYS = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'] as const

const EMPTY_DAY_SLOTS: DaySlots = { MORNING: [], EVENING: [], NIGHT: [] }

function emptyDaySlots(): DaySlots {
  return { MORNING: [], EVENING: [], NIGHT: [] }
}

function toDateKey(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function startOfMonth(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), 1)
}

function buildMonthView(viewDate: Date) {
  const year = viewDate.getFullYear()
  const month = viewDate.getMonth()
  const first = new Date(year, month, 1)
  const mondayOffset = (first.getDay() + 6) % 7
  const gridStart = new Date(year, month, 1 - mondayOffset)
  const lastDate = new Date(year, month + 1, 0).getDate()
  const weekCount = Math.ceil((mondayOffset + lastDate) / 7)
  const todayKey = ukDateKey(new Date())
  const cells: MonthCell[] = []

  for (let i = 0; i < weekCount * 7; i += 1) {
    const date = new Date(gridStart)
    date.setDate(gridStart.getDate() + i)
    const dateKey = toDateKey(date)
    cells.push({
      dateKey,
      dayLabel: String(date.getDate()),
      isToday: dateKey === todayKey,
      muted: date.getMonth() !== month,
    })
  }

  return {
    cells,
    start: cells[0].dateKey,
    end: cells[cells.length - 1].dateKey,
    title: formatUkMonthYear(viewDate),
  }
}

function SlotGlyph({ slot }: { slot: EventTimeSlot }) {
  if (slot === 'MORNING') {
    return (
      <svg className="calendar-slot-icon" viewBox="0 0 16 16" aria-hidden>
        <circle cx="8" cy="8" r="2.4" fill="none" stroke="currentColor" strokeWidth="1.5" />
        <path
          d="M8 1.6v1.5M8 12.9v1.5M1.6 8h1.5M12.9 8h1.5M3.3 3.3l1.1 1.1M11.6 11.6l1.1 1.1M12.7 3.3l-1.1 1.1M4.4 11.6l-1.1 1.1"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>
    )
  }
  if (slot === 'EVENING') {
    return (
      <svg className="calendar-slot-icon" viewBox="0 0 16 16" aria-hidden>
        <path
          d="M2 11.2h12M4.2 11.2a3.8 3.8 0 0 1 7.6 0M8 3.2v1.6M3.4 6.1l1.1.8M12.6 6.1l-1.1.8"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>
    )
  }
  return (
    <svg className="calendar-slot-icon" viewBox="0 0 16 16" aria-hidden>
      <path
        d="M10.4 2.2A5.8 5.8 0 1 0 13.8 10.2 4.6 4.6 0 0 1 10.4 2.2Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function getSlotState(bookings: CalendarBookingItem[]) {
  const confirmed = bookings.find(
    (b) => b.status === 'CONFIRMED' || b.status === 'COMPLETED'
  )
  const provisionals = bookings.filter((b) => b.status === 'PROVISIONAL')

  if (confirmed) {
    return {
      kind: 'BOOKED' as const,
      confirmed,
      provisionals,
    }
  }
  if (provisionals.length > 0) {
    return {
      kind: 'PROVISIONAL' as const,
      confirmed: null,
      provisionals,
    }
  }
  return {
    kind: 'AVAILABLE' as const,
    confirmed: null,
    provisionals: [],
  }
}

const CalendarDayCard = memo(function CalendarDayCard({
  dateKey,
  dayLabel,
  isToday,
  muted,
  daySlots,
}: {
  dateKey: string
  dayLabel: string
  isToday: boolean
  muted: boolean
  daySlots: DaySlots
}) {
  const slotStates = EVENT_TIME_SLOTS.map((slot) => ({
    slot,
    state: getSlotState(daySlots[slot]),
  }))
  const bookedCount = slotStates.filter((s) => s.state.kind === 'BOOKED').length
  const holdCount = slotStates.filter((s) => s.state.kind === 'PROVISIONAL').length

  return (
    <article
      className={cn('calendar-day-card', muted && 'is-muted', isToday && 'is-today')}
      data-date={dateKey}
    >
      <header className="calendar-day-head">
        <span className="calendar-day-num">{dayLabel}</span>
        {isToday ? <span className="calendar-day-today">Today</span> : null}
        <span className="calendar-day-dots" aria-hidden>
          {bookedCount > 0 ? <i className="is-booked" /> : null}
          {holdCount > 0 ? <i className="is-hold" /> : null}
          {bookedCount === 0 && holdCount === 0 ? <i /> : null}
        </span>
      </header>
      <div className="calendar-day-slots">
        {slotStates.map(({ slot, state }) => {
          const label = slotLabel(slot)
          const statusText =
            state.kind === 'BOOKED'
              ? (state.confirmed?.reference ?? 'Booked')
              : state.kind === 'PROVISIONAL'
                ? `Hold ×${state.provisionals.length}`
                : 'Available'

          return (
            <div
              key={slot}
              className={cn('calendar-slot-row', `is-${state.kind.toLowerCase()}`)}
              title={`${label}: ${statusText}`}
            >
              <SlotGlyph slot={slot} />
              <span className="calendar-slot-copy">
                <span className="calendar-slot-label">{label}</span>
                <span className="calendar-slot-status">{statusText}</span>
              </span>
            </div>
          )
        })}
      </div>
    </article>
  )
})

function CalendarPageInner() {
  const { toast } = useToast()
  const [viewDate, setViewDate] = useState(() => startOfMonth(new Date()))
  const [range, setRange] = useState<{ start: string; end: string } | null>(null)
  const [items, setItems] = useState<CalendarBookingItem[]>([])
  const [fetching, setFetching] = useState(false)
  const [refreshing, setRefreshing] = useState(false)

  const monthView = useMemo(() => buildMonthView(viewDate), [viewDate])

  const loadRange = useCallback(
    async (start: string, end: string, isRefresh = false) => {
      if (isRefresh) setRefreshing(true)
      else setFetching(true)
      try {
        const data = await fetchCalendarBookings({ start, end })
        setItems(data.items)
      } catch {
        toast({
          title: 'Could not load calendar',
          description: 'Please refresh and try again.',
          variant: 'error',
        })
      } finally {
        setFetching(false)
        setRefreshing(false)
      }
    },
    [toast]
  )

  useEffect(() => {
    setRange({ start: monthView.start, end: monthView.end })
    void loadRange(monthView.start, monthView.end)
  }, [monthView.start, monthView.end, loadRange])

  const byDateAndSlot = useMemo(() => {
    const map = new Map<string, DaySlots>()
    for (const item of items) {
      let entry = map.get(item.dateKey)
      if (!entry) {
        entry = emptyDaySlots()
        map.set(item.dateKey, entry)
      }
      entry[item.eventTimeSlot].push(item)
    }
    return map
  }, [items])

  const summary = useMemo(() => {
    const confirmedSlots = items.filter(
      (i) => i.status === 'CONFIRMED' || i.status === 'COMPLETED'
    ).length
    const provisionalHolds = items.filter((i) => i.status === 'PROVISIONAL').length
    const fullyBookedDays = Array.from(byDateAndSlot.values()).filter((day) =>
      EVENT_TIME_SLOTS.every((slot) => getSlotState(day[slot]).kind === 'BOOKED')
    ).length
    return { confirmedSlots, provisionalHolds, fullyBookedDays }
  }, [items, byDateAndSlot])

  return (
    <div className={adminPage}>
      <div className={adminPageHeader}>
        <div className={adminPageHeaderText}>
          <div className="flex items-center gap-2">
            <CalendarDays className="h-5 w-5 shrink-0 text-gold" />
            <h1 className={adminPageTitle}>Venue Calendar</h1>
          </div>
          <p className="mt-1 max-w-2xl text-sm text-muted">
            Every date has 3 slots: Morning, Evening and Night. Confirmed bookings turn green
            and lock that slot against double-booking.
          </p>
        </div>
        <Button
          type="button"
          variant="gold"
          size="sm"
          className="w-full rounded-lg px-3.5 sm:w-auto"
          onClick={() => {
            if (range) void loadRange(range.start, range.end, true)
          }}
          disabled={refreshing || !range}
        >
          <RefreshCw
            className={`h-4 w-4 ${refreshing || fetching ? 'animate-spin' : ''}`}
          />
          Refresh
        </Button>
      </div>

      <div className={adminStatGrid3}>
        {[
          {
            label: 'Confirmed slots',
            hint: 'In current month view',
            value: summary.confirmedSlots,
            valueClass: 'text-success',
          },
          {
            label: 'Provisional holds',
            hint: 'Awaiting confirmation',
            value: summary.provisionalHolds,
            valueClass: 'text-gold-dark',
          },
          {
            label: 'Fully booked days',
            hint: 'All three slots taken',
            value: summary.fullyBookedDays,
            valueClass: 'text-black',
          },
        ].map((stat) => (
          <div
            key={stat.label}
            className="rounded-2xl border border-black/10 bg-white p-4 shadow-sm ring-1 ring-black/[0.03] sm:p-5"
          >
            <p className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
              {stat.label}
            </p>
            <p className={cn('mt-1 text-3xl font-bold tabular-nums tracking-tight', stat.valueClass)}>
              {stat.value}
            </p>
            <p className="mt-1 text-[13px] text-neutral-500 sm:text-sm">{stat.hint}</p>
          </div>
        ))}
      </div>

      <div className={adminPanel}>
        <div className={adminPanelToolbar}>
          <div className="rounded-xl border border-black/10 bg-neutral-50 px-4 py-2.5">
            <h2 className="text-base font-semibold text-black">Availability by slot</h2>
            <p className="mt-0.5 text-[13px] text-neutral-500 sm:text-sm">
              Each date shows Morning, Evening and Night as separate rows.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 text-[13px] sm:text-sm">
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-success bg-success px-2.5 py-1.5 font-medium text-white">
              <CheckCircle2 className="h-4 w-4" />
              Confirmed (Booked)
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-gold/40 bg-gold/25 px-2.5 py-1.5 font-medium text-gold-dark">
              <Clock className="h-4 w-4" />
              Provisional hold
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-black/10 bg-ivory px-2.5 py-1.5 font-medium text-black">
              Available (Free)
            </span>
          </div>
        </div>
        <div
          className={cn('relative min-h-[20rem]', refreshing && 'pointer-events-none')}
          aria-busy={fetching || refreshing}
        >
          <div
            className={cn(
              'shabnam-calendar overflow-x-auto rounded-2xl border border-black/10 bg-gradient-to-b from-neutral-50/80 to-white p-3 sm:p-4 transition-opacity duration-200',
              (fetching || refreshing) && 'opacity-75'
            )}
          >
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-black/10 bg-white px-4 py-3 shadow-sm">
              <div className="flex items-center gap-1.5">
                <Button
                  type="button"
                  variant="gold"
                  size="icon"
                  className="h-9 w-9 rounded-lg"
                  aria-label="Previous month"
                  onClick={() =>
                    setViewDate((prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1))
                  }
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <Button
                  type="button"
                  variant="gold"
                  size="icon"
                  className="h-9 w-9 rounded-lg"
                  aria-label="Next month"
                  onClick={() =>
                    setViewDate((prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1))
                  }
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
                <Button
                  type="button"
                  variant="gold"
                  size="sm"
                  className="ml-1 h-9 rounded-lg px-3 text-xs"
                  onClick={() => setViewDate(startOfMonth(new Date()))}
                >
                  Today
                </Button>
              </div>
              <h3 className="text-lg font-semibold tracking-tight text-black sm:text-xl">
                {monthView.title}
              </h3>
            </div>

            <div className="venue-month-grid">
              <div className="venue-month-weekdays">
                {WEEKDAYS.map((day) => (
                  <div key={day} className="venue-month-weekday">
                    {day}
                  </div>
                ))}
              </div>
              <div className="venue-month-days">
                {monthView.cells.map((cell) => (
                  <CalendarDayCard
                    key={cell.dateKey}
                    dateKey={cell.dateKey}
                    dayLabel={cell.dayLabel}
                    isToday={cell.isToday}
                    muted={cell.muted}
                    daySlots={byDateAndSlot.get(cell.dateKey) ?? EMPTY_DAY_SLOTS}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export const CalendarPage = memo(CalendarPageInner)
