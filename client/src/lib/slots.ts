export type EventTimeSlot = 'MORNING' | 'EVENING' | 'NIGHT'

export const EVENT_TIME_SLOTS: EventTimeSlot[] = ['MORNING', 'EVENING', 'NIGHT']

export function slotLabel(slot: EventTimeSlot | string): string {
  if (slot === 'MORNING') return 'Morning'
  if (slot === 'EVENING') return 'Evening'
  if (slot === 'NIGHT') return 'Night'
  return slot
}

export function slotWindow(slot: EventTimeSlot): string {
  if (slot === 'MORNING') return 'Daytime (approx. 10:00 – 16:00)'
  if (slot === 'EVENING') return 'Evening (approx. 16:00 – 20:00)'
  return 'Night (approx. 20:00 – 00:00)'
}
