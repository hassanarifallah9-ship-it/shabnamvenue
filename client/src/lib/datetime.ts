/** Shabnam Venue — all displayed times use UK local time (London). */
export const VENUE_TIME_ZONE = 'Europe/London' as const

function toDate(value: string | Date): Date | null {
  const d = typeof value === 'string' ? new Date(value) : value
  return Number.isNaN(d.getTime()) ? null : d
}

/** Date only, e.g. 22 Dec 2026 (Europe/London). */
export function formatUkDate(value: string | Date | null | undefined): string {
  if (value == null) return '—'
  const d = toDate(value)
  if (!d) return '—'
  return d.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: VENUE_TIME_ZONE,
  })
}

/** Date and time, e.g. 22 Dec 2026, 15:30 (Europe/London). */
export function formatUkDateTime(value: string | Date | null | undefined): string {
  if (value == null) return '—'
  const d = toDate(value)
  if (!d) return '—'
  return d.toLocaleString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
    timeZone: VENUE_TIME_ZONE,
  })
}

/** `YYYY-MM-DD` in venue timezone (for calendar “today”, filters). */
export function ukDateKey(value: Date = new Date()): string {
  return value.toLocaleDateString('en-CA', { timeZone: VENUE_TIME_ZONE })
}

export function formatUkMonthYear(value: Date): string {
  return value.toLocaleString('en-GB', {
    month: 'long',
    year: 'numeric',
    timeZone: VENUE_TIME_ZONE,
  })
}

/** Default for `<input type="date">` in venue timezone. */
export function ukTodayInputValue(): string {
  return ukDateKey(new Date())
}

function ukDayUtcMs(dateKey: string): number {
  const [y, m, d] = dateKey.split('-').map((n) => Number(n))
  return Date.UTC(y!, m! - 1, d!)
}

/** Calendar days from today (UK) to the event date — for countdown copy. */
export function ukDaysUntil(eventDate: string | Date): number {
  const eventKey = ukDateKey(typeof eventDate === 'string' ? new Date(eventDate) : eventDate)
  const todayKey = ukDateKey()
  return Math.round((ukDayUtcMs(eventKey) - ukDayUtcMs(todayKey)) / 86_400_000)
}