import { Settings } from 'lucide-react'
import { ModulePlaceholder } from '@/components/shared/module-placeholder'

export { EnquiriesPage } from '@/pages/admin/enquiries'
export { BookingsPage } from '@/pages/admin/bookings'
export { CalendarPage } from '@/pages/admin/calendar'
export { CustomersPage } from '@/pages/admin/customers'
export { PackagesPage } from '@/pages/admin/packages'
export { CateringPage } from '@/pages/admin/catering'
export { InvoicesPage } from '@/pages/admin/invoices'
export { PaymentsPage } from '@/pages/admin/payments'
export { StaffListPage } from '@/pages/admin/staff-list'
export { StaffRotaPage } from '@/pages/admin/staff-rota'

export function SettingsPage() {
  return (
    <ModulePlaceholder
      title="Settings"
      description="Venue settings including provisional hold expiry, booking terms, and alcohol prohibition notice."
      icon={Settings}
      notes={['Booking terms must state that alcohol is strictly prohibited.']}
    />
  )
}
