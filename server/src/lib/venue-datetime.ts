export const VENUE_TIME_ZONE = 'Europe/London' as const;

function toDate(value: Date | string): Date | null {
  const d = value instanceof Date ? value : new Date(value);
  return Number.isNaN(d.getTime()) ? null : d;
}

export function formatVenueDate(d: Date | string | null): string {
  if (d == null) return '—';
  const date = toDate(d);
  if (!date) return '—';
  return date.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: VENUE_TIME_ZONE,
  });
}

export function formatVenueDateTime(d: Date | string | null): string {
  if (d == null) return '—';
  const date = toDate(d);
  if (!date) return '—';
  return date.toLocaleString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
    timeZone: VENUE_TIME_ZONE,
  });
}