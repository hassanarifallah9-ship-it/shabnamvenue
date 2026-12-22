/** Copy and media aligned with https://shabnamvenue.com/packages */
export const packagePageFootnotes: Record<string, string> = {
  SILVER:
    'Tailored packages available — contact us for pricing and customised solutions designed around your event needs.',
  GOLD: 'Tailored packages available — contact us for pricing and personalised event customisation.',
  PLATINUM:
    'Tailored luxury packages available — contact us for pricing and bespoke event planning tailored to your vision.',
  SMALL_HALL:
    'Customisable packages available — contact us for pricing and tailored arrangements to suit your requirements.',
}

export const packagesPageFaqs = [
  {
    question: 'What events do you host?',
    answer:
      'We host weddings, receptions, parties, birthdays, meetings, corporate events, and more.',
  },
  {
    question: 'How can I book a date?',
    answer: 'Simply reach out via our enquiry form or call our office to check availability.',
  },
  {
    question: 'Are catering services included?',
    answer:
      'We offer preferred catering partners, or you may bring your own with prior approval.',
  },
  {
    question: 'Is parking available onsite?',
    answer: 'Yes, ample parking is available for all guests.',
  },
  {
    question: 'Do you provide event setup?',
    answer: 'Our team assists with setup to ensure your event runs smoothly.',
  },
  {
    question: 'What is your cancellation policy?',
    answer: 'Reach us via the contact form or call our office during business hours.',
  },
] as const

export function packageDetailTitle(name: string, tagline: string | null): string {
  if (!tagline) return name
  return `${name} — ${tagline}`
}

/** Split seeded description into intro paragraphs like the live packages page. */
export function packageIntroParagraphs(description: string | null): string[] {
  if (!description?.trim()) return []
  let text = description.trim()
  const pricingNote = text.search(
    /(?:Tailored|Customisable) packages available — contact us for pricing/i
  )
  if (pricingNote > 0) text = text.slice(0, pricingNote).trim()
  const sentences =
    text.match(/[^.!?]+[.!?]+(?:\s|$)/g)?.map((s) => s.trim()) ?? [text]
  if (sentences.length <= 1) return sentences
  return [sentences[0]!, sentences.slice(1).join(' ')]
}