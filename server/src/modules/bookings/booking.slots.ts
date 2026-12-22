import { EventTimeSlot } from '@prisma/client';

export const EVENT_TIME_SLOTS: EventTimeSlot[] = [
  EventTimeSlot.MORNING,
  EventTimeSlot.EVENING,
  EventTimeSlot.NIGHT,
];

export function slotLabel(slot: EventTimeSlot | string): string {
  if (slot === 'MORNING') return 'Morning';
  if (slot === 'EVENING') return 'Evening';
  if (slot === 'NIGHT') return 'Night';
  return slot;
}
