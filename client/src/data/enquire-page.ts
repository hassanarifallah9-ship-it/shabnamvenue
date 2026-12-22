import { siteContact } from '@/data/site'

export const enquirePageHero = {
  title: 'Book Now',
  subtitle: 'Have questions? Reach out to reserve your perfect venue today.',
} as const

export const enquireFormIntro = {
  title: 'Send An Enquiry',
  subtitle: 'Reach out to book your perfect venue today.',
} as const

export const enquireVenueIntro = {
  title: 'Venue Info',
  body: 'Reach out to reserve your perfect spot for any occasion. We’re here to help with all your venue needs.',
} as const

export const enquireMapQuery =
  '10 Knowsley St, Cheetham Hill, Manchester M8 8GF, United Kingdom'

export const enquireCtaBand = {
  title: 'Book Now',
  subtitle: 'Reach out to reserve your spot or ask any questions.',
} as const

export const enquireFaqs = [
  {
    question: 'How to book?',
    answer: 'Simply fill out the enquiry form with your event details and preferred dates.',
  },
  {
    question: 'Available dates?',
    answer: 'Please contact us directly to check venue availability for your desired dates.',
  },
  {
    question: 'Contact details?',
    answer:
      'Our venue reservation includes space rental, basic seating arrangements, and access to on-site facilities.',
  },
  {
    question: 'Cancellation policy?',
    answer: 'Cancellations must be made at least 7 days before the event to avoid fees.',
  },
  {
    question: 'What is included?',
    answer: 'Reach us via the contact form or call our office during business hours.',
  },
] as const

export const enquireVenueGrid = [
  {
    label: 'Address',
    value: siteContact.address.full.replace(', UK', ', United Kingdom'),
  },
  {
    label: 'Phone Number',
    value: siteContact.phone,
    href: siteContact.phoneHref,
  },
  {
    label: 'Email',
    value: siteContact.email,
    href: siteContact.emailHref,
  },
  {
    label: 'Enquiry Hours',
    value: `Mon- Fri: 11am - 6pm\nSat- Sun: 1pm -8pm`,
  },
  {
    label: 'Venue Available',
    value: 'Mon- Sun',
  },
  {
    label: 'WhatsApp',
    whatsapp: true as const,
  },
] as const