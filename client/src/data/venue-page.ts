import { siteContact } from '@/data/site'

const cardBase = '/assets/images/reference/venue-hire'

export function venueHireCardImage(index: number): string {
  const n = ((index - 1) % 19) + 1
  return `${cardBase}/card-${String(n).padStart(2, '0')}.png`
}

export const venuePageHero = {
  title: 'Versatile Spaces for Every Occasion',
  subtitle:
    'Beyond grand weddings, our versatile hall and intimate spaces adapt effortlessly for wellness classes, corporate lunches, cultural markets, and creative studio hire.',
} as const

export type VenueHireCardItem = {
  title: string
  description: string
  image: string
  viewMore?: boolean
}

export type VenueBusinessCardItem = VenueHireCardItem & {
  /** Taller copy block — masonry column layout on desktop */
  size?: 'tall' | 'medium'
}

export const venuePrivateCelebrations = {
  title: 'Private Celebrations & Parties',
  intro:
    'From an intimate birthday dinner to a glittering New Year’s Eve gala, Shabnam Venue transforms for every milestone. Our team handles the details so you can simply celebrate.',
  cards: [
    {
      title: 'Birthdays',
      description:
        'Mark another year with a celebration tailored to your style — from intimate dinners to lively all-ages parties.',
      image: venueHireCardImage(1),
    },
    {
      title: 'Weddings',
      description:
        'Celebrate the beginning of forever in a setting that feels as special as the moment itself — intimate, romantic, and entirely yours.',
      image: venueHireCardImage(2),
    },
    {
      title: 'Engagements',
      description:
        'A day this significant deserves a venue that rises to the occasion — elegant spaces, attentive service, and a setting worthy of forever.',
      image: venueHireCardImage(3),
    },
    {
      title: 'Anniversaries',
      description:
        'Honour the years shared together with a private celebration styled to reflect your story — personalised, warm, and memorable.',
      image: venueHireCardImage(4),
    },
    {
      title: 'Family Reunions',
      description:
        'Bring every generation together under one roof with a welcoming layout, flexible catering arrangements, and space for the whole family.',
      image: venueHireCardImage(5),
    },
    {
      title: 'Baby Showers',
      description:
        'Welcome the newest arrival in style — soft décor, bespoke styling, and a relaxed atmosphere for family and friends to gather and celebrate.',
      image: venueHireCardImage(6),
    },
    {
      title: 'Graduations',
      description:
        'Mark the achievement of a lifetime with a gathering as accomplished as the graduate — stylish, celebratory, and proudly personal.',
      image: venueHireCardImage(7),
    },
    {
      title: 'Private Celebrations',
      description:
        'Whatever the occasion, whatever the scale — our flexible spaces and dedicated team deliver celebrations crafted entirely around you.',
      image: venueHireCardImage(8),
      viewMore: true,
    },
  ] satisfies VenueHireCardItem[],
} as const

export const venueBusinessEvents = {
  eyebrow: 'Corporate & Business',
  title: 'Events That Mean Business',
  intro:
    'Shabnam Venue brings the same effortless elegance to your corporate calendar. From high-stakes conferences to celebratory galas, every detail is handled with discretion and precision — so your event leaves a lasting impression.',
  footer:
    'Ready to plan your next corporate event at Shabnam Venue? Our dedicated events team is on hand to tailor every detail to your brief.',
  /** Column-major order for 4-column CSS masonry (matches live site) */
  cards: [
    {
      title: 'Corporate Christmas Parties',
      description:
        'Host a Christmas party that your guests will talk about long after the season ends — festive décor, indulgent menus, and a venue that captures the magic of the moment.',
      image: venueHireCardImage(9),
      size: 'tall',
    },
    {
      title: 'Networking Events',
      description:
        'Foster meaningful connections in a space designed for conversation. Flexible layouts and curated catering make your networking evening flow with natural ease.',
      image: venueHireCardImage(13),
      size: 'tall',
    },
    {
      title: 'Product Launches',
      description:
        'Unveil your next innovation in a venue built for impact. Theatrical lighting, stage-ready infrastructure, and a blank canvas for your brand story.',
      image: venueHireCardImage(17),
      size: 'medium',
    },
    {
      title: 'New Year Celebrations',
      description:
        'Ring in the New Year in spectacular style — champagne, dancing, and a midnight countdown in a venue dressed for the grandest night of the year.',
      image: venueHireCardImage(10),
      size: 'medium',
    },
    {
      title: 'Conferences',
      description:
        'Host industry-leading conferences with the infrastructure and atmosphere your audience expects. Full AV capability, tiered seating, and professional front-of-house support.',
      image: venueHireCardImage(14),
      size: 'tall',
    },
    {
      title: 'Award Ceremonies',
      description:
        'Honour excellence with an evening that rises to the occasion. From arrival drinks to final ovation, every moment is choreographed for maximum prestige.',
      image: venueHireCardImage(18),
      size: 'medium',
    },
    {
      title: 'Annual Company Parties',
      description:
        'Mark another year of achievement in a venue that reflects your company’s ambition. Fully branded setups, custom menus, and seamless coordination from arrival to curtain call.',
      image: venueHireCardImage(11),
      size: 'tall',
    },
    {
      title: 'Seminars',
      description:
        'Deliver knowledge in a setting that keeps attention sharp. Our seminar-ready spaces are quiet, well-lit, and configured to your exact specifications.',
      image: venueHireCardImage(15),
      size: 'medium',
    },
    {
      title: 'Presentations',
      description:
        'Make every pitch count. Presentation-ready spaces with crisp projection, stable connectivity, and a professional backdrop that amplifies your message.',
      image: venueHireCardImage(19),
      size: 'tall',
    },
    {
      title: 'Business Meetings',
      description:
        'Close deals and build partnerships in an environment that commands respect. Private, well-equipped, and impeccably presented for your most important conversations.',
      image: venueHireCardImage(12),
      size: 'medium',
    },
    {
      title: 'Team Building',
      description:
        'Bring your team closer in a venue that gives them room to connect. Versatile open layouts adapt to workshops, challenges, and collaborative activities of every kind.',
      image: venueHireCardImage(16),
      size: 'tall',
    },
    {
      title: 'Recruitment & Client Events',
      description:
        'Make an unforgettable first impression on talent and clients alike. A venue that signals quality before a single word is spoken.',
      image: venueHireCardImage(1),
      size: 'tall',
    },
  ] satisfies VenueBusinessCardItem[],
} as const

export const venueCommunityEvents = {
  eyebrow: 'Community & Charity',
  title: 'Gatherings That Give Back',
  intro:
    'Shabnam Venue opens its doors to Manchester’s community — from charity fundraisers and faith gatherings to cultural celebrations and local organisation events. A warm, elegant space where people and purpose come together.',
  cards: [
    {
      title: 'Charity Fundraisers',
      description:
        'Raise more, reach further. Our grand hall lends prestige and warmth to every fundraising drive — from intimate pledge evenings to full gala nights.',
      image: venueHireCardImage(2),
    },
    {
      title: 'Community Meetings',
      description:
        'A neutral, professional setting for Manchester’s community groups, neighbourhood forums, and local councils to meet, plan, and act together.',
      image: venueHireCardImage(3),
    },
    {
      title: 'Cultural Celebrations',
      description:
        'Heritage, tradition, and joy — celebrated in a space that can be dressed to honour any culture with the elegance the occasion deserves.',
      image: venueHireCardImage(4),
    },
    {
      title: 'Awareness Campaigns',
      description:
        'Give your cause a credible platform. Our adaptable spaces create the right environment for impactful awareness events that move people to act.',
      image: venueHireCardImage(5),
    },
    {
      title: 'Social Gatherings',
      description:
        'Whether a seasonal mixer or a neighbourhood celebration, Shabnam Venue sets a refined tone for any social occasion large or small.',
      image: venueHireCardImage(6),
    },
    {
      title: 'Fundraising Dinners',
      description:
        'Seated dinners that inspire generosity — our kitchen-ready hall and stylish décor create memorable fundraising evenings guests will talk about long after.',
      image: venueHireCardImage(7),
    },
    {
      title: 'Community Support Sessions',
      description:
        'A quiet, comfortable space for wellbeing workshops, peer-support circles, and community outreach sessions run by local organisations.',
      image: venueHireCardImage(8),
    },
    {
      title: 'Prayer Meets',
      description:
        'Respectful, adaptable, and private — our venue can be configured to honour your congregational needs with comfort and quiet dignity.',
      image: venueHireCardImage(9),
    },
    {
      title: 'Faith Gatherings',
      description:
        'From interfaith dialogues to seasonal religious observances, Shabnam Venue provides a welcoming and sensitively arranged space for faith communities across Manchester.',
      image: venueHireCardImage(10),
    },
    {
      title: 'Local Organisation Events',
      description:
        'AGMs, award ceremonies, training days, and networking lunches — Shabnam Venue is the established choice for Manchester’s charities, clubs, and community bodies.',
      image: venueHireCardImage(11),
    },
  ] satisfies VenueHireCardItem[],
} as const

export const venueHostingBand = {
  title: 'Designed for Seamless Hosting',
  body: [
    'Equipped with high-grade sound systems, versatile lighting controls, and adaptable seating arrangements, Shabnam Venue takes the hassle out of event planning. Our team manages setup details so your attendees enjoy a memorable experience.',
    'From daytime corporate catered lunches to evening mehndi classes and college seminars, our high-capacity venue adjusts to your exact spatial and technical requirements.',
  ],
  image: `${cardBase}/venue-hire-hosting.png`,
} as const

export const venueReserveBand = {
  title: 'Reserve Shabnam Venue Today',
  body: 'Contact our team to discuss hourly or full-day bookings for your upcoming seminar, workshop, or community gathering.',
  emails: [siteContact.email, siteContact.businessEmail],
} as const