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
    question: 'How do I book?',
    answer:
      'Complete the enquiry form on this page with your event date, guest numbers, and package preference. Our team will contact you to confirm availability and next steps. Submitting an enquiry does not reserve the date.',
  },
  {
    question: 'How do I check available dates?',
    answer:
      'Tell us your preferred date in the form. We will check the calendar and come back to you — usually by phone, email, or WhatsApp depending on what you choose.',
  },
  {
    question: 'How can I contact Shabnam Venue?',
    answer: `Call ${siteContact.phone}, email ${siteContact.email}, use the contact page, or message us on WhatsApp. Office enquiry hours are listed above.`,
  },
  {
    question: 'What is your cancellation policy?',
    answer:
      'Cancellation terms depend on your booking contract and how close you are to the event date. We will explain these clearly before you confirm and pay a deposit.',
  },
  {
    question: 'What is included with hire?',
    answer:
      'Every package includes the main hall, bridal room, serving kitchen, and security staffing as described on the Packages page. Catering and paid extras are quoted separately.',
  },
] as const
