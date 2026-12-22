export const siteContact = {
  name: 'Shabnam Venue',
  address: {
    line: '10 Knowsley St, Cheetham Hill',
    city: 'Manchester',
    postcode: 'M8 8GF',
    country: 'UK',
    full: '10 Knowsley St, Cheetham Hill, Manchester M8 8GF, UK',
  },
  phone: '+44 7424 444327',
  phoneHref: 'tel:+447424444327',
  whatsappHref: 'https://wa.me/447424444327',
  email: 'bookings@shabnamvenue.com',
  emailHref: 'mailto:bookings@shabnamvenue.com',
  businessEmail: 'business@shabnamvenue.com',
  businessEmailHref: 'mailto:business@shabnamvenue.com',
  enquiryHours: {
    label: 'Enquiry hours',
    weekdays: 'Mon–Fri 11am–6pm',
    weekends: 'Sat–Sun 1pm–8pm',
  },
} as const

export const alcoholNotice =
  'Alcohol is strictly prohibited at Shabnam Venue. No alcohol may be brought onto or served at the premises.'

/** Main header nav — matches shabnamvenue.com */
export const publicHeaderNavLinks = [
  { label: 'Home', href: '/' },
  { label: 'About', href: '/about' },
  { label: 'Packages', href: '/packages' },
  { label: 'Gallery', href: '/gallery' },
  { label: 'Contact', href: '/contact' },
  { label: 'Enquire Now', href: '/enquire' },
  { label: 'Events & Venue Hire', href: '/venue' },
] as const

/** Footer / secondary explore links */
export const publicNavLinks = [
  { label: 'Home', href: '/' },
  { label: 'About', href: '/about' },
  { label: 'Venue', href: '/venue' },
  { label: 'Packages', href: '/packages' },
  { label: 'Food & Menu', href: '/catering' },
  { label: 'Gallery', href: '/gallery' },
  { label: 'Contact', href: '/contact' },
] as const

export const enquireCta = { label: 'Enquire Now', href: '/enquire' } as const

/** Footer row on shabnamvenue.com */
export const referenceFooterLinks = [
  { label: 'Our Packages', href: '/packages' },
  { label: 'About', href: '/about' },
  { label: 'Gallery', href: '/gallery' },
  { label: 'Enquire Now', href: '/enquire' },
] as const

export const socialLinks = [
  {
    label: 'Facebook',
    href: 'https://www.facebook.com/share/1J5nfEY46J/',
    icon: 'facebook' as const,
  },
  {
    label: 'Instagram',
    href: 'https://www.instagram.com/shabnam.venue?igsh=MTBsaWgwcmU5emdleA==',
    icon: 'instagram' as const,
  },
  {
    label: 'TikTok',
    href: 'https://www.tiktok.com/@shabnamvenue',
    icon: 'tiktok' as const,
  },
] as const

/** Full-bleed hero sits under the fixed header (transparent until scroll). */
export const publicHeroOverlayPaths = ['/', '/gallery'] as const

export const legalLinks = [
  { label: 'Terms & Conditions', href: '/terms' },
  { label: 'Privacy Policy', href: '/privacy' },
] as const

export const seo = {
  defaultTitle: 'Shabnam Venue | Manchester Event & Wedding Venue',
  defaultDescription:
    'Shabnam Venue in Cheetham Hill, Manchester — elegant halls for weddings, mehndi, receptions and celebrations. Enquire about availability and tailored packages.',
  pages: {
    home: {
      title: 'Shabnam Venue | Manchester Event & Wedding Venue',
      description:
        'Celebrate in style at Shabnam Venue, Manchester. Weddings, mehndi, receptions and private events in our Grand Hall. Submit an enquiry today.',
    },
    about: {
      title: 'Elegant Wedding & Event Venue in Manchester | Shabnam Venue',
      description:
        'At Shabnam Venue we create elegant experiences for weddings, birthdays, corporate events and private celebrations in Manchester.',
    },
    venue: {
      title: 'Events and Venue Hire Manchester | Shabnam Venue',
      description:
        'Versatile event spaces at Shabnam Venue — private celebrations, corporate events, community gatherings and seamless hosting in Manchester.',
    },
    packages: {
      title: 'Shabnam Venue Premium Event Packages | Shabnam Venue',
      description:
        'Silver, Gold, Platinum and Small Hall packages at Shabnam Venue, Manchester — tailored experiences for weddings, celebrations and corporate events.',
    },
    catering: {
      title: 'Food Packages & Menu | Shabnam Venue',
      description:
        'See Shabnam Venue food packages and our full menu. Allergen details available from our team.',
    },
    gallery: {
      title: 'Stunning Event Venue Gallery | Shabnam Venue',
      description:
        'Step inside Shabnam Venue through curated images — weddings, birthdays, décor and event spaces in Manchester.',
    },
    contact: {
      title: 'Contact Shabnam Venue Manchester | Enquire & Book Today | Shabnam Venue',
      description:
        'Feel free to contact Shabnam Venue with questions about weddings and events in Manchester — visit, call, email or send a message.',
    },
    enquire: {
      title: 'Book Now | Enquire | Shabnam Venue Manchester',
      description:
        'Book Shabnam Venue in Manchester — send an enquiry, view venue info and reserve your perfect event space today.',
    },
    terms: {
      title: 'Terms & Conditions | Shabnam Venue',
      description: 'Terms and conditions for enquiries and events at Shabnam Venue, Manchester.',
    },
    privacy: {
      title: 'Privacy Policy | Shabnam Venue',
      description: 'How Shabnam Venue handles your personal data when you enquire or contact us.',
    },
  },
} as const