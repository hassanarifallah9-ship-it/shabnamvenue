import { api, type ApiSuccess } from '@/lib/api'

export interface VenuePackageInclusion {
  id: string
  label: string
  isIncluded: boolean
  sortOrder: number
}

export interface VenuePackage {
  id: string
  code: string
  name: string
  slug: string
  tagline: string | null
  description: string | null
  pricePence: number | null
  priceDisplay?: number | null
  currency: string
  capacityMin: number
  capacityMax: number
  sortOrder: number
  isActive: boolean
  isFeatured: boolean
  imagePath: string | null
  inclusions: VenuePackageInclusion[]
}

export interface CateringPackage {
  id: string
  code: string
  name: string
  slug: string
  description: string | null
  pricePence: number
  priceDisplay?: number
  currency: string
  sortOrder: number
  isActive: boolean
  imagePath: string | null
}

export interface MenuItem {
  id: string
  name: string
  description: string | null
  isVegetarian: boolean
  isVegan: boolean
  imagePath: string | null
  sortOrder: number
}

export interface MenuCategory {
  id: string
  name: string
  slug: string
  description: string | null
  sortOrder: number
  isActive: boolean
  imagePath: string | null
  items: MenuItem[]
}

export interface MenuCatalog {
  categories: MenuCategory[]
  allergenNotice: string
  menuGuideNote: string
}

export interface FacilityService {
  id: string
  code: string
  name: string
  description: string | null
  allowsQuantity: boolean
  quantityLabel: string | null
  sortOrder: number
  isOptional: boolean
}

export type PackageSelectionType =
  | 'SILVER'
  | 'GOLD'
  | 'PLATINUM'
  | 'SMALL_HALL'
  | 'NOT_SURE'
  | 'CUSTOM'
export type PreferredContactMethod = 'PHONE' | 'EMAIL' | 'WHATSAPP'

export interface EnquiryFacilityRequest {
  facilityId: string
  quantity?: number
  notes?: string
}

export interface CreateEnquiryPayload {
  eventType: string
  eventDate: string
  eventTimeSlot: 'MORNING' | 'EVENING' | 'NIGHT'
  expectedGuests: number
  eventDescription?: string
  fullName: string
  email: string
  phone: string
  altPhone?: string
  address?: string
  preferredContactMethod: PreferredContactMethod
  packageSelectionType: PackageSelectionType
  venuePackageId?: string
  capacityWarningAck?: boolean
  customPackageNotes?: string
  cateringPackageId?: string
  estimatedAdultGuests?: number
  estimatedChildGuests?: number
  preferredCategoryIds?: string[]
  preferredMenuItemIds?: string[]
  vegetarianRequirements?: string
  veganRequirements?: string
  dietaryRequirements?: string
  allergyNotes?: string
  facilityRequests?: EnquiryFacilityRequest[]
  facilitiesNotes?: string
  seatingArrangement?: string
  stageRequirements?: string
  decorationsPreferences?: string
  themeColourPreferences?: string
  soundLightingNotes?: string
  separateSeatingNotes?: string
  specialRequirements?: string
  termsAccepted: true
  privacyAccepted: true
  nonBookingAcknowledged: true
}

export interface CreateEnquiryResult {
  id: string
  reference: string
  status: string
  message?: string
}

export interface ContactMessagePayload {
  name: string
  email: string
  phone?: string
  subject?: string
  message: string
}

export interface ContactMessageResult {
  id: string
}

async function unwrap<T>(promise: Promise<{ data: ApiSuccess<T> }>): Promise<T> {
  const { data } = await promise
  return data.data
}

export function fetchVenuePackages() {
  return unwrap(api.get<ApiSuccess<VenuePackage[]>>('/catalog/packages'))
}

export function fetchCateringPackages() {
  return unwrap(api.get<ApiSuccess<CateringPackage[]>>('/catalog/catering-packages'))
}

export function fetchMenuCatalog() {
  return unwrap(api.get<ApiSuccess<MenuCatalog>>('/catalog/menu'))
}

export function fetchFacilities() {
  return unwrap(api.get<ApiSuccess<FacilityService[]>>('/catalog/facilities'))
}

export function submitEnquiry(payload: CreateEnquiryPayload) {
  return unwrap(api.post<ApiSuccess<CreateEnquiryResult>>('/enquiries', payload))
}

export function submitContactMessage(payload: ContactMessagePayload) {
  return unwrap(api.post<ApiSuccess<ContactMessageResult>>('/contact', payload))
}