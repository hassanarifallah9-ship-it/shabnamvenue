import { api, type ApiSuccess } from '@/lib/api'
import type { EventTimeSlot } from '@/lib/slots'

export type EnquiryStatus =
  | 'NEW'
  | 'IN_REVIEW'
  | 'CONTACTED'
  | 'QUOTED'
  | 'CLOSED'
  | 'CONVERTED'

export interface AdminEnquiryListItem {
  id: string
  reference: string
  status: EnquiryStatus
  eventType: string
  eventDate: string
  eventTimeSlot: EventTimeSlot
  expectedGuests: number
  fullName: string
  email: string
  phone: string
  packageSelectionType: string
  preferredContactMethod: string
  createdAt: string
}

export interface AdminEnquiryListResponse {
  items: AdminEnquiryListItem[]
  total: number
  counts: Partial<Record<EnquiryStatus, number>>
}

export interface AdminEnquiryDetail extends AdminEnquiryListItem {
  eventStartTime: string
  eventEndTime: string
  eventDescription: string | null
  altPhone: string | null
  address: string | null
  capacityWarningAck: boolean
  customPackageNotes: string | null
  facilitiesNotes: string | null
  venuePackage: { id: string; code: string; name: string; capacityMax: number } | null
  cateringPackage: { id: string; code: string; name: string } | null
  facilityRequests: Array<{
    id: string
    quantity: number
    notes: string | null
    facility: { id: string; code: string; name: string }
  }>
  updatedAt: string
}

async function unwrap<T>(promise: Promise<{ data: ApiSuccess<T> }>): Promise<T> {
  const res = await promise
  return res.data.data
}

export function fetchAdminEnquiries(params?: { status?: EnquiryStatus; q?: string }) {
  return unwrap(
    api.get<ApiSuccess<AdminEnquiryListResponse>>('/enquiries', { params })
  )
}

export function fetchAdminEnquiry(id: string) {
  return unwrap(api.get<ApiSuccess<AdminEnquiryDetail>>(`/enquiries/${id}`))
}

export function updateAdminEnquiryStatus(id: string, body: { status: EnquiryStatus }) {
  return unwrap(
    api.patch<
      ApiSuccess<{ id: string; reference: string; status: EnquiryStatus; updatedAt: string }>
    >(`/enquiries/${id}/status`, body)
  )
}

export function deleteAdminEnquiry(id: string) {
  return unwrap(api.delete<ApiSuccess<{ id: string; reference: string }>>(`/enquiries/${id}`))
}

export type BookingStatus = 'PROVISIONAL' | 'CONFIRMED' | 'CANCELLED' | 'COMPLETED'
export type StaffPreference = 'MALE_AND_FEMALE' | 'MALE_ONLY' | 'FEMALE_ONLY'
export type BookingFoodCourse =
  | 'CANAPE'
  | 'STARTER'
  | 'PREMIUM_STARTER'
  | 'MAIN'
  | 'PREMIUM_MAIN'
  | 'DESSERT'

export interface AdminCustomerSummary {
  id: string
  firstName: string
  lastName: string
  email: string
  phone: string | null
  city?: string | null
  postcode?: string | null
  createdAt?: string
  _count?: {
    bookings: number
  }
}

export interface AdminCustomerDetail extends AdminCustomerSummary {
  altPhone: string | null
  companyName: string | null
  addressLine1: string | null
  addressLine2: string | null
  county: string | null
  country: string
  notesInternal: string | null
  updatedAt: string
  bookings: Array<{
    id: string
    reference: string
    status: BookingStatus
    eventType: string
    eventDate: string
    eventTimeSlot: EventTimeSlot
    guestCount: number
    totalAmountPence: number
    depositAmountPence: number
    venuePackage: { id: string; name: string }
    payments: Array<{
      id: string
      reference: string
      amountPence: number
      method: PaymentMethod
      type: PaymentType
      status: PaymentStatus
      paidAt: string
      referenceNote: string | null
    }>
  }>
}

export interface AdminBookingListItem {
  id: string
  reference: string
  status: BookingStatus
  eventType: string
  eventDate: string
  eventTimeSlot: EventTimeSlot
  guestCount: number
  ethnicity: string
  musicRequired: boolean
  staffPreference: StaffPreference
  extraRooms: number
  extraSecurity: number
  totalAmountPence: number
  depositAmountPence: number
  balanceAmountPence: number
  createdAt: string
  customer: AdminCustomerSummary
  venuePackage: { id: string; code: string; name: string }
  cateringPackage: { id: string; code: string; name: string } | null
}

export interface AdminBookingListResponse {
  items: AdminBookingListItem[]
  total: number
  counts: Partial<Record<BookingStatus, number>>
}

export interface AdminBookingDetail extends AdminBookingListItem {
  notesInternal: string | null
  provisionalExpiresAt: string | null
  confirmedAt: string | null
  updatedAt: string
  enquiry: { id: string; reference: string; status: string } | null
  createdBy: { id: string; firstName: string; lastName: string; email: string } | null
  foodSelections: Array<{
    id: string
    course: BookingFoodCourse
    menuItem: {
      id: string
      name: string
      isVegetarian: boolean
      isVegan: boolean
      category: { id: string; name: string; slug: string }
    }
  }>
  foodLimits: {
    canape: number
    starter: number
    premiumStarter: number
    main: number
    premiumMain: number
    dessert: number
  } | null
}

export interface CreateBookingPayload {
  customerId?: string
  customer?: {
    firstName: string
    lastName: string
    email: string
    phone: string
    altPhone?: string
    addressLine1?: string
    city?: string
    postcode?: string
  }
  enquiryId?: string
  venuePackageId: string
  cateringPackageId?: string
  eventType: string
  eventDate: string
  eventTimeSlot: EventTimeSlot
  guestCount: number
  ethnicity: string
  musicRequired: boolean
  staffPreference: StaffPreference
  extraRooms?: number
  extraSecurity?: number
  foodSelections?: Array<{ menuItemId: string; course: BookingFoodCourse }>
  totalAmount: number
  depositAmount: number
  notesInternal?: string
  status?: 'PROVISIONAL' | 'CONFIRMED'
}

export function fetchAdminBookings(params?: { status?: BookingStatus; q?: string }) {
  return unwrap(
    api.get<ApiSuccess<AdminBookingListResponse>>('/bookings', { params })
  )
}

export function fetchAdminBooking(id: string) {
  return unwrap(api.get<ApiSuccess<AdminBookingDetail>>(`/bookings/${id}`))
}

export function createAdminBooking(body: CreateBookingPayload) {
  return unwrap(api.post<ApiSuccess<AdminBookingListItem>>('/bookings', body))
}

export function updateAdminBookingStatus(
  id: string,
  body: { status: BookingStatus; notesInternal?: string }
) {
  return unwrap(
    api.patch<ApiSuccess<{ id: string; reference: string; status: BookingStatus }>>(
      `/bookings/${id}/status`,
      body
    )
  )
}

export function deleteAdminBooking(id: string) {
  return unwrap(api.delete<ApiSuccess<{ id: string; reference: string }>>(`/bookings/${id}`))
}

export function fetchAdminCustomers(params?: { q?: string }) {
  return unwrap(
    api.get<ApiSuccess<{ items: AdminCustomerSummary[] }>>('/customers', { params })
  )
}

export function fetchAdminCustomer(id: string) {
  return unwrap(api.get<ApiSuccess<AdminCustomerDetail>>(`/customers/${id}`))
}

export function updateAdminCustomer(id: string, body: { notesInternal?: string }) {
  return unwrap(
    api.patch<ApiSuccess<{ id: string; notesInternal: string | null; updatedAt: string }>>(
      `/customers/${id}`,
      body
    )
  )
}

export interface AdminVenuePackage {
  id: string
  code: string
  name: string
  slug: string
  tagline: string | null
  description: string | null
  pricePence: number | null
  priceDisplay: number | null
  currency: string
  capacityMin: number
  capacityMax: number
  sortOrder: number
  isActive: boolean
  isFeatured: boolean
  imagePath: string | null
  inclusions: Array<{
    id: string
    label: string
    isIncluded: boolean
    sortOrder: number
  }>
  _count: {
    bookings: number
    enquiries: number
  }
}

export function fetchAdminPackages() {
  return unwrap(api.get<ApiSuccess<AdminVenuePackage[]>>('/catalog/admin/packages'))
}

export function updateAdminPackage(
  id: string,
  body: {
    name?: string
    tagline?: string | null
    description?: string | null
    pricePence?: number | null
    capacityMin?: number
    capacityMax?: number
    isActive?: boolean
    isFeatured?: boolean
    inclusions?: Array<{
      id?: string
      label: string
      isIncluded: boolean
      sortOrder?: number
    }>
  }
) {
  return unwrap(api.patch<ApiSuccess<AdminVenuePackage>>(`/catalog/admin/packages/${id}`, body))
}

export interface AdminCateringPackage {
  id: string
  code: string
  name: string
  slug: string
  description: string | null
  pricePence: number
  priceDisplay: number
  currency: string
  sortOrder: number
  isActive: boolean
  _count: {
    bookings: number
    enquiries: number
  }
}

export interface AdminMenuItem {
  id: string
  categoryId: string
  name: string
  description: string | null
  isVegetarian: boolean
  isVegan: boolean
  sortOrder: number
  isActive: boolean
}

export interface AdminMenuCategory {
  id: string
  name: string
  slug: string
  description: string | null
  sortOrder: number
  isActive: boolean
  items: AdminMenuItem[]
}

export interface AdminCateringCatalog {
  cateringPackages: AdminCateringPackage[]
  menuCategories: AdminMenuCategory[]
}

export function fetchAdminCatering() {
  return unwrap(api.get<ApiSuccess<AdminCateringCatalog>>('/catalog/admin/catering'))
}

export function updateAdminCateringPackage(
  id: string,
  body: {
    name?: string
    description?: string | null
    pricePence?: number
    isActive?: boolean
  }
) {
  return unwrap(
    api.patch<ApiSuccess<AdminCateringPackage>>(`/catalog/admin/catering-packages/${id}`, body)
  )
}

export type PaymentMethod = 'BACS' | 'CASH' | 'CARD_AT_VENUE'
export type PaymentType =
  | 'DEPOSIT'
  | 'BALANCE'
  | 'DEPOSIT_RETURN'
  | 'DEPOSIT_DEDUCTION'
  | 'OTHER'
export type PaymentStatus = 'PENDING' | 'VERIFIED' | 'REJECTED'

export interface AdminPaymentItem {
  id: string
  reference: string
  amountPence: number
  method: PaymentMethod
  type: PaymentType
  status: PaymentStatus
  referenceNote: string | null
  paidAt: string
  verifiedAt: string | null
  notesInternal: string | null
  createdAt: string
  booking: {
    id: string
    reference: string
    status: BookingStatus
    eventType: string
    eventDate: string
    totalAmountPence: number
    depositAmountPence: number
    customer: {
      id: string
      firstName: string
      lastName: string
      email: string
      phone: string | null
    }
  }
  verifiedBy: { id: string; firstName: string; lastName: string } | null
}

export interface AdminPaymentsResponse {
  items: AdminPaymentItem[]
  total: number
  counts: Partial<Record<PaymentStatus, number>>
  verifiedTotalPence: number
}

export function fetchAdminPayments(params?: { status?: PaymentStatus; q?: string }) {
  return unwrap(api.get<ApiSuccess<AdminPaymentsResponse>>('/payments', { params }))
}

export interface LedgerPaymentItem {
  id: string
  reference: string
  receiptNumber: string | null
  invoiceId: string | null
  amountPence: number
  method: PaymentMethod
  type: PaymentType
  status: PaymentStatus
  referenceNote: string | null
  paidAt: string
  verifiedAt: string | null
  notesInternal: string | null
  createdAt: string
  verifiedBy: { id: string; firstName: string; lastName: string } | null
  invoice: { invoiceNumber: string } | null
}

export interface CustomerPaymentLedger {
  bookingId: string
  bookingReference: string
  bookingStatus: BookingStatus
  eventType: string
  eventDate: string
  eventTimeSlot: EventTimeSlot
  venuePackageName: string
  customer: {
    id: string
    firstName: string
    lastName: string
    email: string
    phone: string | null
  }
  eventTotalPence: number
  eventPaidPence: number
  eventRemainingPence: number
  depositRequiredPence: number
  depositPaidPence: number
  depositReturnedPence: number
  depositDeductedPence: number
  depositHeldPence: number
  pendingCount: number
  primaryInvoiceId: string | null
  primaryInvoiceNumber: string | null
  payments: LedgerPaymentItem[]
}

export interface PaymentLedgersResponse {
  items: CustomerPaymentLedger[]
  total: number
  totals: {
    totalEventPaidPence: number
    totalEventRemainingPence: number
    totalDepositHeldPence: number
    totalDepositRequiredPence: number
    totalDepositDeductedPence: number
    /** Sum of booking security fees minus verified damage deductions (listed ledgers). */
    totalSecurityFeeAfterDamagePence: number
    totalPendingCount: number
  }
}

export function fetchPaymentLedgers(params?: { q?: string }) {
  return unwrap(api.get<ApiSuccess<PaymentLedgersResponse>>('/payments/ledgers', { params }))
}

export function openAdminPaymentLedger(body: { invoiceId: string }) {
  return unwrap(api.post<ApiSuccess<CustomerPaymentLedger>>('/payments/ledgers/open', body))
}

export function closeAdminPaymentLedger(bookingId: string) {
  return unwrap(
    api.delete<ApiSuccess<{ bookingId: string; reference: string }>>(
      `/payments/ledgers/${bookingId}`
    )
  )
}

export function createAdminPayment(body: {
  bookingId: string
  invoiceId: string
  amount: number
  method: PaymentMethod
  type: PaymentType
  referenceNote?: string
  paidAt: string
  notesInternal?: string
  verifyNow?: boolean
}) {
  return unwrap(api.post<ApiSuccess<AdminPaymentItem>>('/payments', body))
}

export function returnAdminSecurityDeposit(body: {
  bookingId: string
  invoiceId: string
  deductionAmount?: number
  deductionReason?: string
  method: PaymentMethod
  paidAt: string
  referenceNote?: string
  verifyNow?: boolean
}) {
  return unwrap(api.post<ApiSuccess<AdminPaymentItem[]>>('/payments/return-deposit', body))
}

export function updateAdminPaymentStatus(
  id: string,
  body: { status: PaymentStatus; notesInternal?: string }
) {
  return unwrap(api.patch<ApiSuccess<AdminPaymentItem>>(`/payments/${id}/status`, body))
}

export function deleteAdminPayment(id: string) {
  return unwrap(api.delete<ApiSuccess<{ id: string; reference: string }>>(`/payments/${id}`))
}

export type InvoiceType = 'DEPOSIT' | 'BALANCE' | 'FULL'
export type InvoiceStatus =
  | 'DRAFT'
  | 'ISSUED'
  | 'PARTIALLY_PAID'
  | 'PAID'
  | 'CANCELLED'

export interface AdminInvoiceItem {
  id: string
  invoiceNumber: string
  type: InvoiceType
  status: InvoiceStatus
  amountPence: number
  paidAmountPence: number
  remainingBalancePence: number
  isAutoGenerated: boolean
  dueDate: string | null
  issuedAt: string
  paidAt: string | null
  notes: string | null
  createdAt: string
  booking: {
    id: string
    reference: string
    status: BookingStatus
    eventType: string
    eventDate: string
    eventTimeSlot: EventTimeSlot
    guestCount: number
    totalAmountPence: number
    depositAmountPence: number
    venuePackage: { id: string; name: string }
    customer: {
      id: string
      firstName: string
      lastName: string
      email: string
      phone: string | null
    }
  }
  createdBy: { id: string; firstName: string; lastName: string } | null
  liveSummary: {
    eventTotalPence: number
    eventPaidPence: number
    eventRemainingPence: number
    depositTotalPence: number
    depositPaidPence: number
    depositReturnedPence: number
    depositDeductedPence: number
    depositHeldPence: number
  }
}

export interface AdminInvoicesResponse {
  items: AdminInvoiceItem[]
  total: number
  counts: Partial<Record<InvoiceStatus, number>>
  paidTotalPence: number
}

export function fetchAdminInvoices(params?: {
  status?: InvoiceStatus
  due?: 'unpaid' | 'all'
  payable?: 'true'
  q?: string
}) {
  return unwrap(api.get<ApiSuccess<AdminInvoicesResponse>>('/invoices', { params }))
}

export function createAdminInvoice(body: {
  bookingId: string
  type: InvoiceType
  amount?: number
  dueDate?: string
  notes?: string
  status?: 'DRAFT' | 'ISSUED' | 'PAID'
}) {
  return unwrap(api.post<ApiSuccess<AdminInvoiceItem>>('/invoices', body))
}

export function updateAdminInvoiceStatus(
  id: string,
  body: { status: InvoiceStatus; notes?: string }
) {
  return unwrap(api.patch<ApiSuccess<AdminInvoiceItem>>(`/invoices/${id}/status`, body))
}

export function deleteAdminInvoice(id: string) {
  return unwrap(
    api.delete<ApiSuccess<{ id: string; invoiceNumber: string }>>(`/invoices/${id}`)
  )
}

export interface DashboardStatsResponse {
  kpis: {
    totalEnquiries: number
    newEnquiries: number
    convertedEnquiries: number
    totalBookings: number
    confirmedBookings: number
    provisionalBookings: number
    bookingCustomersCount: number
    eventTotalPence: number
    eventPaidPence: number
    eventRemainingPence: number
    depositHeldPence: number
    depositReturnedPence: number
    depositDeductedPence: number
  }
  monthlyTrend: Array<{
    month: string
    bookings: number
    enquiries: number
    revenueGbp: number
  }>
  eventTypeBreakdown: Array<{
    eventType: string
    count: number
  }>
  topPackage: { name: string; count: number } | null
  slotBreakdown: {
    morning: number
    evening: number
    night: number
  }
  rates: {
    enquiryConversionPct: number
    bookingConfirmationPct: number
  }
}

export function fetchDashboardStats() {
  return unwrap(api.get<ApiSuccess<DashboardStatsResponse>>('/dashboard/stats'))
}

export interface SlotBookingSummary {
  id: string
  reference: string
  status?: BookingStatus
  eventType: string
  guestCount: number
  customerName: string
}

export interface DateSlotAvailability {
  slot: EventTimeSlot
  isBooked: boolean
  confirmedBooking: SlotBookingSummary | null
  provisionalCount: number
  provisionalBookings: SlotBookingSummary[]
}

export interface BookingAvailabilityResponse {
  date: string
  slots: {
    MORNING: DateSlotAvailability
    EVENING: DateSlotAvailability
    NIGHT: DateSlotAvailability
  }
}

export interface CalendarBookingItem {
  id: string
  reference: string
  status: BookingStatus
  eventType: string
  eventDate: string
  dateKey: string
  eventTimeSlot: EventTimeSlot
  guestCount: number
  totalAmountPence: number
  depositAmountPence: number
  customer: {
    id: string
    firstName: string
    lastName: string
    phone: string | null
  }
  venuePackage: {
    id: string
    code: string
    name: string
  }
}

export interface CalendarBookingsResponse {
  start: string
  end: string
  items: CalendarBookingItem[]
}

export function fetchBookingAvailability(date: string) {
  return unwrap(
    api.get<ApiSuccess<BookingAvailabilityResponse>>('/bookings/availability', {
      params: { date },
    })
  )
}

export function fetchCalendarBookings(params?: { start?: string; end?: string }) {
  return unwrap(
    api.get<ApiSuccess<CalendarBookingsResponse>>('/bookings/calendar', { params })
  )
}

export type VenueStaffRole =
  | 'WAITER'
  | 'CHEF'
  | 'KITCHEN_STAFF'
  | 'SECURITY'
  | 'EVENT_MANAGER'

export interface VenueStaffItem {
  id: string
  name: string
  email: string
  phone: string | null
  defaultRole: VenueStaffRole
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export interface StaffRotaItem {
  id: string
  dutyRole: VenueStaffRole
  createdAt: string
  updatedAt: string
  staff: VenueStaffItem
  booking: {
    id: string
    reference: string
    eventType: string
    eventDate: string
    eventTimeSlot: EventTimeSlot
    status: BookingStatus
  }
}

export interface StaffRotaBookingOption {
  id: string
  reference: string
  eventType: string
  eventDate: string
  eventTimeSlot: EventTimeSlot
  status: BookingStatus
  customer: { firstName: string; lastName: string }
}

export function fetchVenueStaff(params?: { q?: string }) {
  return unwrap(api.get<ApiSuccess<{ items: VenueStaffItem[] }>>('/staff', { params }))
}

export function createVenueStaff(body: {
  name: string
  email: string
  phone?: string
  defaultRole: VenueStaffRole
}) {
  return unwrap(api.post<ApiSuccess<VenueStaffItem>>('/staff', body))
}

export function updateVenueStaff(
  id: string,
  body: Partial<{
    name: string
    email: string
    phone: string
    defaultRole: VenueStaffRole
  }>
) {
  return unwrap(api.patch<ApiSuccess<VenueStaffItem>>(`/staff/${id}`, body))
}

export function deleteVenueStaff(id: string) {
  return unwrap(api.delete<ApiSuccess<{ id: string }>>(`/staff/${id}`))
}

export function fetchStaffRota(params?: {
  bookingId?: string
  eventDate?: string
  q?: string
}) {
  return unwrap(api.get<ApiSuccess<{ items: StaffRotaItem[] }>>('/staff/rota', { params }))
}

export function fetchStaffRotaBookings() {
  return unwrap(
    api.get<ApiSuccess<{ items: StaffRotaBookingOption[] }>>('/staff/rota/bookings')
  )
}

export function checkStaffRotaConflict(body: {
  staffId: string
  bookingId: string
  excludeAssignmentId?: string
}) {
  return unwrap(
    api.post<
      ApiSuccess<{
        conflict: boolean
        conflicts: Array<{
          assignmentId: string
          bookingReference: string
          eventType: string
          eventDate: string
          eventTimeSlot: EventTimeSlot
        }>
      }>
    >('/staff/rota/conflict-check', body)
  )
}

export function createStaffRotaAssignment(body: {
  staffId: string
  bookingId: string
  dutyRole: VenueStaffRole
}) {
  return unwrap(api.post<ApiSuccess<StaffRotaItem>>('/staff/rota', body))
}

export function updateStaffRotaAssignment(
  id: string,
  body: Partial<{
    staffId: string
    bookingId: string
    dutyRole: VenueStaffRole
  }>
) {
  return unwrap(api.patch<ApiSuccess<StaffRotaItem>>(`/staff/rota/${id}`, body))
}

export function deleteStaffRotaAssignment(id: string) {
  return unwrap(api.delete<ApiSuccess<{ id: string }>>(`/staff/rota/${id}`))
}
