import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider } from '@/contexts/auth-context'
import { ToastProvider } from '@/components/ui/toast'
import { AdminLayout } from '@/components/layout/admin-layout'
import { PublicLayout } from '@/components/public/public-layout'
import { AdminLoginPage } from '@/pages/admin/login'
import { DashboardPage } from '@/pages/admin/dashboard'
import { BookingsPage } from '@/pages/admin/bookings'
import {
  CalendarPage,
  CateringPage as AdminCateringPage,
  CustomersPage,
  EnquiriesPage,
  InvoicesPage,
  PackagesPage as AdminPackagesPage,
  PaymentsPage,
  SettingsPage,
  StaffListPage,
  StaffRotaPage,
} from '@/pages/admin/modules'
import { HomePage } from '@/pages/public/home'
import { AboutPage } from '@/pages/public/about'
import { VenuePage } from '@/pages/public/venue'
import { PackagesPage } from '@/pages/public/packages'
import { CateringPage } from '@/pages/public/catering'
import { GalleryPage } from '@/pages/public/gallery'
import { ContactPage } from '@/pages/public/contact'
import { TermsPage } from '@/pages/public/terms'
import { PrivacyPage } from '@/pages/public/privacy'
import { EnquirePage } from '@/pages/public/enquire'

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <Routes>
            <Route element={<PublicLayout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/venue" element={<VenuePage />} />
              <Route path="/packages" element={<PackagesPage />} />
              <Route path="/catering" element={<CateringPage />} />
              <Route path="/gallery" element={<GalleryPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/enquire" element={<EnquirePage />} />
              <Route path="/terms" element={<TermsPage />} />
              <Route path="/privacy" element={<PrivacyPage />} />
            </Route>

            <Route path="/admin/login" element={<AdminLoginPage />} />
            <Route path="/admin" element={<AdminLayout />}>
              <Route index element={<DashboardPage />} />
              <Route path="enquiries" element={<EnquiriesPage />} />
              <Route path="bookings" element={<BookingsPage />} />
              <Route path="calendar" element={<CalendarPage />} />
              <Route path="customers" element={<CustomersPage />} />
              <Route path="packages" element={<AdminPackagesPage />} />
              <Route path="catering" element={<AdminCateringPage />} />
              <Route path="invoices" element={<InvoicesPage />} />
              <Route path="payments" element={<PaymentsPage />} />
              <Route path="staff/rota" element={<StaffRotaPage />} />
              <Route path="staff" element={<StaffListPage />} />
              <Route path="settings" element={<SettingsPage />} />
            </Route>
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  )
}
