export type VenueStaffRole =
  | 'WAITER'
  | 'CHEF'
  | 'KITCHEN_STAFF'
  | 'SECURITY'
  | 'EVENT_MANAGER'

export const VENUE_STAFF_ROLE_OPTIONS: { value: VenueStaffRole; label: string }[] = [
  { value: 'WAITER', label: 'Waiter' },
  { value: 'CHEF', label: 'Chef' },
  { value: 'KITCHEN_STAFF', label: 'Kitchen Staff' },
  { value: 'SECURITY', label: 'Security' },
  { value: 'EVENT_MANAGER', label: 'Event Manager' },
]

export function venueStaffRoleLabel(role: VenueStaffRole): string {
  return VENUE_STAFF_ROLE_OPTIONS.find((o) => o.value === role)?.label ?? role
}