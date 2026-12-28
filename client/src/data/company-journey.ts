/** Shared copy — after enquiry / how Shabnam Venue works with new leads */
export const enquiryJourneyIntro = {
  title: 'What happens next?',
  body: 'A simple, transparent process from your first message to a confirmed celebration — no online payment at any stage.',
} as const

export const enquiryJourneySteps = [
  {
    id: 'submit',
    title: 'You send your enquiry',
    body: 'Share your date, guest numbers, and package preference using the form above. This does not reserve the venue.',
  },
  {
    id: 'review',
    title: 'We review availability',
    body: 'Our team checks the calendar and your requirements. If we need clarification, we will call, email, or WhatsApp you.',
  },
  {
    id: 'quote',
    title: 'We follow up with next steps',
    body: 'You receive guidance on pricing, optional extras, and how to secure your date with a deposit — arranged offline at the venue.',
  },
] as const